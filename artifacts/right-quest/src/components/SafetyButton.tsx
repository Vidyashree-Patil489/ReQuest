import { useState } from "react";
import { X, Heart, Phone } from "lucide-react";

export default function SafetyButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="You Are Safe — Emergency Contacts"
        className="safety-pulse"
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9000,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #f9a8d4, #ec4899)",
          border: "3px solid rgba(255,255,255,0.6)",
          boxShadow: "0 4px 20px rgba(236,72,153,0.5), 0 2px 8px rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <Heart size={22} fill="white" stroke="white" />
      </button>

      {open && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(10, 7, 20, 0.75)",
            backdropFilter: "blur(6px)",
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: "1.5rem",
              boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
              width: "100%",
              maxWidth: 360,
              overflow: "hidden",
              animation: "safetyCardIn 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards",
            }}
          >
            {/* Header */}
            <div
              style={{
                background: "linear-gradient(135deg, #fce7f3, #fdf2f8)",
                padding: "1.25rem 1.25rem 1rem",
                borderBottom: "1px solid #fce7f3",
                position: "relative",
              }}
            >
              <button
                onClick={() => setOpen(false)}
                style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "rgba(0,0,0,0.08)",
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                <X size={16} />
              </button>
              <div style={{ fontSize: 36, marginBottom: 4 }}>💗</div>
              <h2
                style={{
                  fontFamily: "'Press Start 2P', monospace",
                  fontSize: 14,
                  color: "#be185d",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                You Are Safe
              </h2>
              <p style={{ color: "#9d174d", fontSize: 13, marginTop: 6, marginBottom: 0, lineHeight: 1.5 }}>
                If something is wrong, tell a trusted adult or call:
              </p>
            </div>

            {/* Contact cards */}
            <div style={{ padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Childline */}
              <a
                href="tel:1098"
                style={{ textDecoration: "none" }}
              >
                <div
                  style={{
                    borderRadius: "1rem",
                    padding: "1rem",
                    background: "linear-gradient(135deg, #f5f3ff, #ede9fe)",
                    border: "1.5px solid #c4b5fd",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Phone size={20} color="white" />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: "#1e1b4b" }}>Childline</p>
                    <p style={{ margin: "2px 0 0", fontFamily: "'Press Start 2P', monospace", fontSize: 16, color: "#7c3aed" }}>1098</p>
                    <p style={{ margin: "3px 0 0", fontSize: 11, color: "#6d28d9" }}>Free · 24/7 · Always there for you</p>
                  </div>
                </div>
              </a>

              {/* iCall */}
              <a
                href="tel:9152987821"
                style={{ textDecoration: "none" }}
              >
                <div
                  style={{
                    borderRadius: "1rem",
                    padding: "1rem",
                    background: "linear-gradient(135deg, #fffbeb, #fef3c7)",
                    border: "1.5px solid #fcd34d",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #d97706, #f59e0b)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Phone size={20} color="white" />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: "#1c1917" }}>iCall</p>
                    <p style={{ margin: "2px 0 0", fontFamily: "'Press Start 2P', monospace", fontSize: 12, color: "#b45309" }}>9152987821</p>
                    <p style={{ margin: "3px 0 0", fontSize: 11, color: "#92400e" }}>Counseling support</p>
                  </div>
                </div>
              </a>
            </div>

            {/* Footer */}
            <div
              style={{
                padding: "0.75rem 1.25rem 1.25rem",
                textAlign: "center",
              }}
            >
              <p style={{ margin: 0, fontSize: 13, color: "#7c3aed", fontWeight: 700 }}>
                You are brave for reaching out 💜
              </p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes safetyCardIn {
          from { opacity: 0; transform: scale(0.85) translateY(16px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes safetyPulse {
          0%, 100% { box-shadow: 0 4px 20px rgba(236,72,153,0.5), 0 2px 8px rgba(0,0,0,0.3), 0 0 0 0 rgba(236,72,153,0.4); }
          50%       { box-shadow: 0 4px 20px rgba(236,72,153,0.5), 0 2px 8px rgba(0,0,0,0.3), 0 0 0 10px rgba(236,72,153,0); }
        }
        .safety-pulse { animation: safetyPulse 2.5s ease-in-out infinite; }
      `}</style>
    </>
  );
}
