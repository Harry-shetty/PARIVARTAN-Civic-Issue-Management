import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Load environment variables FIRST
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Debug environment variables
console.log('=== ENVIRONMENT DEBUG ===');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', PORT);
console.log('API Key exists:', !!process.env.GEMINI_API_KEY);
console.log('API Key length:', process.env.GEMINI_API_KEY?.length || 0);
console.log('API Key starts with AIza:', process.env.GEMINI_API_KEY?.startsWith('AIza'));
console.log('Current working directory:', process.cwd());
console.log('__dirname:', __dirname);
console.log('========================');

// Test if we can access the API key
if (!process.env.GEMINI_API_KEY) {
    console.error('❌ CRITICAL: GEMINI_API_KEY is not set!');
    console.error('Please check your .env file exists and contains the API key');
    console.error('Expected location: /Users/harrysmac/Documents/SatHack/backend/.env');
    // Don't exit, let's try to continue for debugging
} else {
    console.log('✅ API Key loaded successfully');
}

// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Import and use routes
try {
    const { default: recognizeRoute } = await import('./routes/recognize.js');
    app.use('/api', recognizeRoute);
    console.log('✅ Routes loaded successfully');
} catch (error) {
    console.error('❌ Failed to load routes:', error);
}

// Health check with environment info
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        environment: {
            hasApiKey: !!process.env.GEMINI_API_KEY,
            apiKeyLength: process.env.GEMINI_API_KEY?.length || 0,
            apiKeyValid: process.env.GEMINI_API_KEY?.startsWith('AIza') || false,
            port: PORT,
            nodeVersion: process.version,
            workingDir: process.cwd()
        }
    });
});

// Environment debug endpoint
app.get('/debug/env', (req, res) => {
    res.json({
        hasApiKey: !!process.env.GEMINI_API_KEY,
        apiKeyLength: process.env.GEMINI_API_KEY?.length || 0,
        apiKeyPreview: process.env.GEMINI_API_KEY?.substring(0, 10) + '...' || 'Not found',
        allEnvKeys: Object.keys(process.env).filter(key => key.includes('GEMINI') || key.includes('API')),
        nodeEnv: process.env.NODE_ENV,
        port: process.env.PORT
    });
});

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'PARIVARTAN Backend Server',
        status: 'running',
        apiKeyStatus: !!process.env.GEMINI_API_KEY ? 'loaded' : 'missing',
        endpoints: [
            'GET /health',
            'GET /debug/env',
            'GET /api/test-api',
            'POST /api/recognize'
        ]
    });
});

// Error handlers
app.use((err, req, res, next) => {
    console.error('=== GLOBAL ERROR ===');
    console.error('Error:', err.message);
    console.error('Stack:', err.stack);
    console.error('==================');
    
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: err.message
    });
});

app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health: http://localhost:${PORT}/health`);
    console.log(`🔧 Debug: http://localhost:${PORT}/debug/env`);
    console.log(`🧪 Test API: http://localhost:${PORT}/api/test-api`);
    console.log('========================================');
});