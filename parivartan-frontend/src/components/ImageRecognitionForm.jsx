import React, { useState } from "react";

export default function ImageRecognitionForm() {
  const [department, setDepartment] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [verification, setVerification] = useState(null);

  const handleFile = (e) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
    setStatus("");
    setVerification(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!department) return setStatus("Please select a department.");
    if (!file) return setStatus("Please attach an image.");

    setLoading(true);
    setStatus("Processing image...");

    try {
      const fd = new FormData();
      fd.append("department", department);
      fd.append("image", file);

      const res = await fetch("http://localhost:5000/api/recognize", {
        method: "POST",
        body: fd,
      });

      const data = await res.json();

      if (data.success) {
        setVerification(data);
        if (data.verified) {
          setStatus("Verification Successful: " + data.message);
        } else {
          setStatus("Verification Failed: " + data.message);
        }
      } else {
        setStatus("Error: " + data.message);
      }
    } catch (err) {
      setStatus("Error: " + (err?.message ?? "Upload failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDepartment("");
    setFile(null);
    setPreview(null);
    setStatus("");
    setVerification(null);
  };

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      width: "100%",
      padding: "20px",
      boxSizing: "border-box"
    }}>
      <div style={{
        maxWidth: 900,
        width: "100%",
        background: "#ffffff",
        border: "1px solid #dee2e6",
        borderRadius: 8,
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        overflow: "hidden"
      }}>
        {/* Government Header */}
        <div style={{
          background: "linear-gradient(90deg, #1e7e34 0%, #004085 100%)",
          color: "white",
          padding: "25px 40px",
          textAlign: "center",
          borderBottom: "3px solid #004085"
        }}>
          <h1 style={{
            margin: 0,
            fontSize: "2.2rem",
            fontWeight: 700,
            letterSpacing: "1px",
            color: "white"
          }}>
            PARIVARTAN
          </h1>
          <p style={{
            margin: "8px 0 0 0",
            fontSize: "1rem",
            opacity: 0.9,
            fontWeight: 400
          }}>
            Government of Punjab | Civic Issue Management System
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: 40,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <h2 style={{
            textAlign: "center",
            marginBottom: 30,
            color: "#495057",
            fontSize: "1.3rem",
            fontWeight: 500
          }}>
            Image Recognition & Department Verification
          </h2>

          <div style={{ width: "100%", marginBottom: 25 }}>
            <label style={{
              display: "block",
              textAlign: "left",
              marginBottom: 8,
              fontWeight: 600,
              color: "#1e7e34",
              fontSize: "14px"
            }}>
              Department Selection *
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={loading}
              required
              style={{
                width: "100%",
                padding: "12px 16px",
                border: "1px solid #dee2e6",
                borderRadius: 6,
                fontSize: 14,
                background: "#fff",
                color: "#495057",
                transition: "border-color 0.2s ease"
              }}
              onFocus={(e) => e.target.style.borderColor = "#004085"}
              onBlur={(e) => e.target.style.borderColor = "#dee2e6"}
            >
              <option value="">-- Select Department --</option>
              <option value="pwd">Public Works Department (PWD)</option>
              <option value="municipal">Municipal Corporation / Nagar Council / Nagar Panchayat</option>
              <option value="traffic-police">Traffic Police</option>
              <option value="water-sanitation">Water Supply & Sanitation Department</option>
              <option value="pspcl">Punjab State Power Corporation Limited (PSPCL)</option>
              <option value="health-welfare">Health & Family Welfare Department</option>
              <option value="civil-surgeon">Civil Surgeon's Office</option>
              <option value="punjab-police">Punjab Police (SSP, Kapurthala)</option>
              <option value="education">District Education Officer (DEO) – School Education Department</option>
              <option value="agriculture">Agriculture & Farmers' Welfare Department</option>
              <option value="food-civil-supplies">Food & Civil Supplies Department</option>
              <option value="roadways">Punjab Roadways / PRTC</option>
              <option value="rto">Regional Transport Office (RTO)</option>
              <option value="revenue">Revenue Department (under Deputy Commissioner)</option>
              <option value="social-security">Social Security & Women & Child Development</option>
              <option value="pollution-control">Punjab Pollution Control Board (PPCB)</option>
              <option value="forest">Forest Department</option>
              <option value="disaster-management">District Disaster Management Authority (DDMA)</option>
            </select>
          </div>

          <div style={{ width: "100%", marginBottom: 25 }}>
            <label style={{
              display: "block",
              textAlign: "left",
              marginBottom: 8,
              fontWeight: 600,
              color: "#004085",
              fontSize: "14px"
            }}>
              Upload Evidence Image *
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              disabled={loading}
              required
              style={{
                width: "100%",
                padding: 12,
                border: "2px dashed #dee2e6",
                borderRadius: 6,
                background: "#f8f9fa",
                transition: "all 0.2s ease",
                fontSize: 14
              }}
            />
            <p style={{
              fontSize: "12px",
              color: "#6c757d",
              margin: "6px 0 0 0",
              textAlign: "left"
            }}>
              Supported formats: JPG, PNG, GIF (Max size: 10MB)
            </p>
          </div>

          {preview && (
            <div style={{
              width: "100%",
              marginBottom: 25,
              textAlign: "center",
              padding: 20,
              background: "#f8f9fa",
              border: "1px solid #dee2e6",
              borderRadius: 6
            }}>
              <p style={{
                margin: "0 0 15px 0",
                fontWeight: 600,
                color: "#495057"
              }}>
                Image Preview
              </p>
              <img
                src={preview}
                alt="Evidence preview"
                style={{
                  maxWidth: "100%",
                  maxHeight: 300,
                  borderRadius: 6,
                  border: "1px solid #dee2e6",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
                }}
              />
            </div>
          )}

          <div style={{
            display: "flex",
            gap: 12,
            justifyContent: "center",
            marginBottom: 25,
            width: "100%"
          }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "12px 24px",
                background: loading ? "#6c757d" : "#1e7e34",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: 500,
                fontSize: 14,
                minWidth: 120,
                transition: "background-color 0.2s ease"
              }}
            >
              {loading ? "Processing..." : "Submit for Verification"}
            </button>
            
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              style={{
                padding: "12px 24px",
                background: "#fff",
                color: "#004085",
                border: "1px solid #004085",
                borderRadius: 6,
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: 500,
                fontSize: 14,
                minWidth: 120,
                transition: "all 0.2s ease"
              }}
            >
              Reset Form
            </button>
          </div>

          {status && (
            <div
              style={{
                width: "100%",
                padding: 15,
                borderRadius: 6,
                textAlign: "center",
                fontSize: 14,
                fontWeight: 500,
                border: "1px solid",
                ...(status.includes("Successful") ? {
                  background: "#d4edda",
                  color: "#155724",
                  borderColor: "#c3e6cb"
                } : status.includes("Failed") ? {
                  background: "#fff3cd",
                  color: "#856404",
                  borderColor: "#ffeaa7"
                } : {
                  background: "#f8d7da",
                  color: "#721c24",
                  borderColor: "#f5c6cb"
                })
              }}
            >
              {status}
            </div>
          )}

          {verification && (
            <div style={{
              width: "100%",
              marginTop: 25,
              background: "#f8f9fa",
              border: "1px solid #dee2e6",
              borderRadius: 6,
              padding: 25,
              display: "flex",
              justifyContent: "center",
              alignItems: "center"
            }}>
              <div style={{
                background: "#fff",
                padding: 25,
                borderRadius: 8,
                border: "1px solid #dee2e6",
                textAlign: "center",
                minWidth: 300
              }}>
                <h3 style={{
                  margin: "0 0 15px 0",
                  fontSize: "1.2rem",
                  fontWeight: 600,
                  color: "#495057"
                }}>
                  Verification Status
                </h3>
                
                <div style={{
                  fontSize: "2rem",
                  fontWeight: 700,
                  color: verification.verified ? "#1e7e34" : "#dc3545",
                  margin: "0 0 10px 0"
                }}>
                  {verification.verified ? "✅ VERIFICATION SUCCESSFUL" : "❌ VERIFICATION UNSUCCESSFUL"}
                </div>

                {verification.message && (
                  <div style={{
                    fontSize: "14px",
                    color: "#495057",
                    fontStyle: "italic",
                    padding: "10px",
                    background: "#f8f9fa",
                    borderRadius: 4,
                    marginTop: 10
                  }}>
                    {verification.message}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}