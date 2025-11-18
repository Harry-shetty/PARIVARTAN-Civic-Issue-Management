import express from 'express';
import multer from 'multer';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }
});

// Initialize Gemini AI
let genAI = null;
let initError = null;

try {
    console.log('=== INITIALIZING GEMINI AI ===');
    
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY environment variable is not set');
    }
    
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('✅ Gemini AI initialized successfully');
    
} catch (error) {
    initError = error;
    console.error('❌ Failed to initialize Gemini AI:', error.message);
}

// Department-specific verification criteria for ALL departments
const departmentCriteria = {
    pwd: {
        name: 'Public Works Department (PWD)',
        keywords: ['road', 'pothole', 'pavement', 'street', 'infrastructure', 'bridge', 'construction', 'crack', 'damaged', 'highway', 'asphalt', 'concrete'],
        description: 'Roads, bridges, potholes, street infrastructure, construction work, pavement damage'
    },
    municipal: {
        name: 'Municipal Corporation',
        keywords: ['garbage', 'waste', 'trash', 'litter', 'dump', 'sanitation', 'cleaning', 'dirty', 'sewage', 'drain'],
        description: 'Garbage collection, waste management, street cleaning, sanitation issues, littering'
    },
    'traffic-police': {
        name: 'Traffic Police',
        keywords: ['traffic', 'vehicle', 'accident', 'signal', 'car', 'truck', 'bus', 'crash', 'violation', 'jam'],
        description: 'Traffic violations, accidents, vehicle issues, signal problems, road congestion'
    },
    'water-sanitation': {
        name: 'Water Supply & Sanitation',
        keywords: ['water', 'pipe', 'leakage', 'tap', 'supply', 'drain', 'flooding', 'burst', 'leak', 'sewage'],
        description: 'Water supply issues, pipe leakages, drainage problems, flooding, water contamination'
    },
    pspcl: {
        name: 'PSPCL',
        keywords: ['electricity', 'power', 'cable', 'wire', 'pole', 'transformer', 'electrical', 'electric', 'outage'],
        description: 'Electricity issues, power outages, electrical cables, transformers, power lines'
    },
    'health-welfare': {
        name: 'Health & Family Welfare',
        keywords: ['hospital', 'clinic', 'health', 'medical', 'patient', 'disease', 'doctor', 'medicine', 'healthcare'],
        description: 'Hospital issues, medical facilities, healthcare problems, clinic conditions'
    },
    'civil-surgeon': {
        name: "Civil Surgeon's Office",
        keywords: ['medical', 'surgery', 'hospital', 'health', 'patient', 'clinic', 'doctor', 'healthcare', 'surgical'],
        description: 'Medical facilities, surgical issues, hospital administration problems'
    },
    'punjab-police': {
        name: 'Punjab Police',
        keywords: ['crime', 'police', 'theft', 'robbery', 'assault', 'dispute', 'violence', 'law enforcement', 'security'],
        description: 'Crime reports, security issues, law enforcement problems, public safety concerns'
    },
    education: {
        name: 'Education Department',
        keywords: ['school', 'college', 'education', 'student', 'classroom', 'building', 'institution', 'teacher', 'academic'],
        description: 'School infrastructure, educational facilities, classroom issues, academic institution problems'
    },
    agriculture: {
        name: 'Agriculture Department',
        keywords: ['farm', 'crop', 'soil', 'irrigation', 'agriculture', 'pesticide', 'harvest', 'cattle', 'farming', 'field'],
        description: 'Agricultural issues, farming problems, crop damage, irrigation issues, livestock concerns'
    },
    'food-civil-supplies': {
        name: 'Food & Civil Supplies',
        keywords: ['ration', 'food', 'supply', 'grain', 'stock', 'distribution', 'market', 'supplies', 'grocery'],
        description: 'Food distribution issues, ration problems, supply chain issues, market concerns'
    },
    roadways: {
        name: 'Punjab Roadways',
        keywords: ['bus', 'roadways', 'transport', 'vehicle', 'public transport', 'depot', 'terminal', 'transportation'],
        description: 'Public transport issues, bus problems, depot concerns, transportation facilities'
    },
    rto: {
        name: 'Regional Transport Office',
        keywords: ['vehicle', 'registration', 'license', 'transport', 'motor', 'automobile', 'car', 'truck', 'driving'],
        description: 'Vehicle registration issues, license problems, transport documentation, motor vehicle concerns'
    },
    revenue: {
        name: 'Revenue Department',
        keywords: ['land', 'property', 'revenue', 'tax', 'record', 'documentation', 'dispute', 'legal', 'government'],
        description: 'Land issues, property disputes, revenue problems, documentation issues'
    },
    'social-security': {
        name: 'Social Security',
        keywords: ['welfare', 'social', 'security', 'pension', 'assistance', 'child', 'women', 'elderly', 'support'],
        description: 'Social welfare issues, pension problems, assistance program concerns, support services'
    },
    'pollution-control': {
        name: 'Pollution Control Board',
        keywords: ['pollution', 'air', 'water', 'smoke', 'emission', 'hazardous', 'contamination', 'toxic', 'environment'],
        description: 'Pollution issues, environmental problems, contamination concerns, emission violations'
    },
    forest: {
        name: 'Forest Department',
        keywords: ['tree', 'forest', 'vegetation', 'environment', 'wildlife', 'jungle', 'green', 'nature', 'deforestation'],
        description: 'Forest issues, tree problems, environmental concerns, wildlife issues, vegetation damage'
    },
    'disaster-management': {
        name: 'Disaster Management Authority',
        keywords: ['disaster', 'emergency', 'flood', 'fire', 'earthquake', 'crisis', 'rescue', 'relief', 'calamity'],
        description: 'Disaster situations, emergency issues, crisis management, relief problems, calamity concerns'
    }
};

const getDepartmentName = (dept) => {
    return departmentCriteria[dept]?.name || dept;
};

// Create detailed prompt for Gemini AI
const createVerificationPrompt = (department) => {
    const criteria = departmentCriteria[department];
    
    // If department not in our list, create a generic prompt
    if (!criteria) {
        return `You are an expert government official responsible for verifying civic issue reports.

TASK: Analyze this image and determine if it shows a genuine civic issue that requires government attention.

VERIFICATION CRITERIA:
1. Does the image show a clear problem or issue?
2. Is this issue something that would require government intervention?
3. Is there clear evidence of the problem in the image?
4. Is the image quality sufficient to identify the issue?

RESPONSE FORMAT:
Respond with exactly one of these:
- "VERIFIED: [brief reason why this is a valid civic issue]"
- "NOT VERIFIED: [brief reason why this doesn't qualify as a civic issue]"

Now analyze the image:`;
    }

    return `You are an expert government official responsible for verifying civic issue reports for the ${criteria.name}.

TASK: Analyze this image and determine if it shows issues that fall under ${criteria.name} jurisdiction.

DEPARTMENT SCOPE: ${criteria.description}

VERIFICATION CRITERIA:
1. Does the image show problems related to: ${criteria.keywords.join(', ')}?
2. Is this issue something that ${criteria.name} would handle?
3. Is there clear evidence of the problem in the image?
4. Is the image quality sufficient to identify the issue?

RESPONSE FORMAT:
Respond with exactly one of these:
- "VERIFIED: [brief reason why it matches this department]"
- "NOT VERIFIED: [brief reason why it doesn't match this department]"

EXAMPLES FOR ${criteria.name}:
✅ VERIFIED cases: Clear ${criteria.description} visible in image
❌ NOT VERIFIED cases: Issues outside department scope, unclear images, no relevant problems visible

Be strict in verification - only verify if the image clearly shows issues within this department's responsibility.

Now analyze the image:`;
};

// Main recognition route
router.post('/recognize', upload.single('image'), async (req, res) => {
    try {
        console.log('=== AI VERIFICATION REQUEST ===');
        
        if (initError) {
            return res.status(500).json({
                success: false,
                message: 'AI service initialization failed: ' + initError.message
            });
        }
        
        if (!genAI) {
            return res.status(500).json({
                success: false,
                message: 'AI service not available'
            });
        }

        const { department } = req.body;

        if (!department) {
            return res.status(400).json({ success: false, message: 'Department not selected' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Image not provided' });
        }

        console.log('Processing image for department:', department);
        console.log('File size:', (req.file.size / 1024 / 1024).toFixed(2), 'MB');

        // Validate image type
        if (!req.file.mimetype.startsWith('image/')) {
            return res.status(400).json({
                success: false,
                message: 'Invalid file type. Please upload an image.'
            });
        }

        // Convert image to base64
        const imageBase64 = req.file.buffer.toString('base64');
        const mimeType = req.file.mimetype;

        // Create detailed verification prompt (works for all departments now)
        const prompt = createVerificationPrompt(department);

        console.log('🤖 Calling Gemini AI for verification...');

        // Call Gemini AI
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        const result = await model.generateContent([
            {
                inlineData: {
                    data: imageBase64,
                    mimeType: mimeType,
                },
            },
            prompt,
        ]);

        const response = await result.response;
        const aiResponse = response.text().trim();
        
        console.log('🤖 AI Response:', aiResponse);

        // Parse AI response
        const isVerified = aiResponse.toUpperCase().includes('VERIFIED:') && !aiResponse.toUpperCase().includes('NOT VERIFIED:');
        
        let message;
        if (isVerified) {
            message = aiResponse.replace(/^VERIFIED:\s*/i, '').trim();
        } else {
            message = aiResponse.replace(/^NOT VERIFIED:\s*/i, '').trim();
        }

        const responseData = {
            success: true,
            verified: isVerified,
            message: message,
            department: getDepartmentName(department)
        };

        console.log('✅ Verification result:', { verified: isVerified, department });
        res.json(responseData);

    } catch (error) {
        console.error('❌ AI Verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing image with AI',
            error: error.message
        });
    }
});

// Health check route
router.get('/test', (req, res) => {
    res.json({
        success: true,
        message: 'AI verification service is working',
        aiStatus: genAI ? 'initialized' : 'not initialized',
        timestamp: new Date().toISOString()
    });
});

export default router;