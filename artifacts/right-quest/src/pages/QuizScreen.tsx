import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Zap, Lightbulb, ChevronRight, BookOpen, Volume2, VolumeX } from "lucide-react";
import Starfield from "@/components/Starfield";
import { islands, XP_PER_CORRECT, UNLOCK_ORDER } from "@/data/quizData";
import { taskLaws } from "@/data/taskLaws";
import { useGame } from "@/context/GameContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { useGameAudio } from "@/hooks/useGameAudio";

type Phase = "brief" | "quiz" | "result";
type AnswerState = "idle" | "correct" | "wrong";

interface XPPopup { id: number; x: number; y: number }
interface CoinPopup { id: number; x: number; y: number }

function getRank(score: number, total: number) {
  const p = score / total;
  if (p === 1)   return { title: "CHAMPION!", emoji: "🏆", color: "#f59e0b" };
  if (p >= 0.75) return { title: "DEFENDER",  emoji: "⭐", color: "#a855f7" };
  if (p >= 0.5)  return { title: "LEARNER",   emoji: "📚", color: "#3b82f6" };
  return         { title: "TRY AGAIN",        emoji: "💪", color: "#ec4899" };
}

function useTypewriter(text: string, speed = 22) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed(""); setDone(false); let i = 0;
    const id = setInterval(() => { i++; setDisplayed(text.slice(0, i)); if (i >= text.length) { clearInterval(id); setDone(true); } }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return { displayed, done };
}

function useCountdown(seconds: number, active: boolean) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (!active) { setRemaining(seconds); return; }
    setRemaining(seconds);
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, [active, seconds]);
  return remaining;
}

/* ── Island theme config ── */
const ISLAND_THEMES: Record<string, { bg: string; accent: string; glow: string; particles: string[] }> = {
  education: {
    bg: "linear-gradient(160deg, #0f1a0a 0%, #1a3a0d 40%, #0d2a20 100%)",
    accent: "#4ade80",
    glow: "rgba(74,222,128,0.3)",
    particles: ["📚","✏️","🔬","💡","🎓","📐","🔭","📝"],
  },
  health: {
    bg: "linear-gradient(160deg, #0a0f1a 0%, #0d2a3a 40%, #0a1a2a 100%)",
    accent: "#22d3ee",
    glow: "rgba(34,211,238,0.3)",
    particles: ["❤️","💊","🩺","🌿","💉","🩹","🫁","🌡️"],
  },
  safety: {
    bg: "linear-gradient(160deg, #0a0f1a 0%, #0d1a3a 40%, #0a0d2a 100%)",
    accent: "#60a5fa",
    glow: "rgba(96,165,250,0.3)",
    particles: ["🛡️","🔒","⭐","🌟","🔐","✅","🦺","💙"],
  },
  identity: {
    bg: "linear-gradient(160deg, #12061a 0%, #2a0d4a 40%, #1a062a 100%)",
    accent: "#c084fc",
    glow: "rgba(192,132,252,0.3)",
    particles: ["🌈","🪪","✨","🌟","💫","🎭","🌸","🦋"],
  },
  courtroom: {
    bg: "linear-gradient(160deg, #0d0704 0%, #1c0c04 40%, #100800 100%)",
    accent: "#c9a227",
    glow: "rgba(201,162,39,0.3)",
    particles: ["⚖️","📜","🔨","⭐","📋","🏛️","🎖️","✍️"],
  },
};

/* ── Floating Particles ── */
function FloatingParticles({ islandId }: { islandId: string }) {
  const theme = ISLAND_THEMES[islandId] ?? ISLAND_THEMES.education;
  const items = theme.particles;
  const count = 10;
  return (
    <>
      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(0px) rotate(0deg); opacity: 0.6; }
          50%  { opacity: 0.9; }
          100% { transform: translateY(-110vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="fixed pointer-events-none select-none"
          style={{
            left: `${5 + (i * 9.5) % 90}%`,
            bottom: `-${10 + (i * 7) % 20}px`,
            fontSize: `${10 + (i % 4) * 4}px`,
            opacity: 0.5 + (i % 3) * 0.15,
            animation: `floatUp ${8 + (i % 5) * 3}s linear ${i * 1.2}s infinite`,
            zIndex: 1,
          }}
        >
          {items[i % items.length]}
        </div>
      ))}
    </>
  );
}

/* ── Island Mascots ── */
function OwlMascot({ reacting }: { reacting: boolean }) {
  return (
    <svg width="70" height="80" viewBox="0 0 70 80" fill="none">
      <ellipse cx="35" cy="52" rx="22" ry="26" fill="#7c5c2a"/>
      <ellipse cx="35" cy="50" rx="18" ry="22" fill="#c49a4a"/>
      <ellipse cx="25" cy="38" rx="12" ry="14" fill="#7c5c2a"/>
      <ellipse cx="45" cy="38" rx="12" ry="14" fill="#7c5c2a"/>
      <ellipse cx="25" cy="38" rx="9" ry="11" fill="#c49a4a"/>
      <ellipse cx="45" cy="38" rx="9" ry="11" fill="#c49a4a"/>
      <circle cx="25" cy="38" r="7" fill="white"/>
      <circle cx="45" cy="38" r="7" fill="white"/>
      <circle cx="25" cy="38" r="4.5" fill="#1a0a3a"/>
      <circle cx="45" cy="38" r="4.5" fill="#1a0a3a"/>
      <circle cx="26.5" cy="36.5" r="1.5" fill="white"/>
      <circle cx="46.5" cy="36.5" r="1.5" fill="white"/>
      <ellipse cx="35" cy="44" rx="3" ry="2" fill="#e07b2a"/>
      <rect x="20" y="8" width="30" height="4" rx="2" fill="#4a2a8a"/>
      <rect x="16" y="12" width="38" height="10" rx="3" fill="#5a3aaa"/>
      <rect x="14" y="10" width="42" height="6" rx="3" fill="#4a2a8a"/>
      <polygon points="24,10 35,2 46,10" fill="#5a3aaa"/>
      <ellipse cx="35" cy="68" rx="18" ry="8" fill="#7c5c2a" opacity="0.6"/>
      {reacting && <ellipse cx="35" cy="34" rx="40" ry="6" fill="rgba(255,220,100,0.12)" style={{ animation:"none" }}/>}
    </svg>
  );
}

function DoctorMascot({ reacting }: { reacting: boolean }) {
  return (
    <svg width="70" height="80" viewBox="0 0 70 80" fill="none">
      <circle cx="35" cy="22" r="16" fill="#f5c5a0"/>
      <rect x="22" y="5" width="26" height="18" rx="13" fill="white"/>
      <rect x="22" y="5" width="26" height="10" rx="13" fill="#e0e8ff"/>
      <circle cx="29" cy="23" r="3.5" fill="#1a1a2a"/>
      <circle cx="41" cy="23" r="3.5" fill="#1a1a2a"/>
      <circle cx="30" cy="22" r="1.2" fill="white"/>
      <circle cx="42" cy="22" r="1.2" fill="white"/>
      <ellipse cx="35" cy="27" rx="2.5" ry="1.5" fill="#d07060"/>
      <path d="M30 30 Q35 34 40 30" stroke="#b06050" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <rect x="18" y="36" width="34" height="36" rx="8" fill="#3a7abf"/>
      <rect x="26" y="36" width="18" height="8" rx="0" fill="white" opacity="0.9"/>
      <rect x="32" y="40" width="6" height="16" rx="1" fill="#e04040"/>
      <rect x="27" y="45" width="16" height="6" rx="1" fill="#e04040"/>
      {reacting && <ellipse cx="12" cy="44" rx="2" ry="8" fill="#ffcccc" opacity="0.6"/>}
      <ellipse cx="35" cy="74" rx="16" ry="6" fill="#3a7abf" opacity="0.4"/>
    </svg>
  );
}

function ShieldMascot({ reacting }: { reacting: boolean }) {
  return (
    <svg width="70" height="80" viewBox="0 0 70 80" fill="none">
      <path d="M35 5 L62 18 L62 45 Q62 65 35 76 Q8 65 8 45 L8 18 Z" fill="#1a5abf"/>
      <path d="M35 12 L56 22 L56 44 Q56 61 35 70 Q14 61 14 44 L14 22 Z" fill="#2a7adf"/>
      <circle cx="35" cy="38" r="12" fill="white" opacity="0.9"/>
      <circle cx="31" cy="36" r="3" fill="#1a1a4a"/>
      <circle cx="39" cy="36" r="3" fill="#1a1a4a"/>
      <circle cx="31.8" cy="35" r="1" fill="white"/>
      <circle cx="39.8" cy="35" r="1" fill="white"/>
      <ellipse cx="35" cy="40" rx="2.5" ry="1.5" fill="#e07060"/>
      <path d="M30 43 Q35 47 40 43" stroke="#c06050" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <path d="M27 42 L31 38 L35 42 L39 38 L43 42" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none"/>
      {reacting && <circle cx="35" cy="38" r="18" fill="rgba(42,122,223,0.15)" stroke="rgba(100,180,255,0.4)" strokeWidth="1"/>}
    </svg>
  );
}

function StarMascot({ reacting }: { reacting: boolean }) {
  return (
    <svg width="70" height="80" viewBox="0 0 70 80" fill="none">
      <polygon points="35,5 40,22 57,22 44,32 49,49 35,39 21,49 26,32 13,22 30,22" fill="#c084fc"/>
      <polygon points="35,12 38.5,22 48,22 41,28 43.5,38 35,32 26.5,38 29,28 22,22 31.5,22" fill="#e0aaff"/>
      <circle cx="31" cy="27" r="2.5" fill="#1a0a3a"/>
      <circle cx="39" cy="27" r="2.5" fill="#1a0a3a"/>
      <circle cx="31.8" cy="26" r="0.8" fill="white"/>
      <circle cx="39.8" cy="26" r="0.8" fill="white"/>
      <ellipse cx="35" cy="31" rx="2" ry="1.3" fill="#d070c0"/>
      <path d="M31 33.5 Q35 37 39 33.5" stroke="#b06090" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <ellipse cx="35" cy="65" rx="14" ry="12" fill="#7c3aed" opacity="0.4"/>
      <rect x="29" y="49" width="12" height="18" rx="6" fill="#9a60f0"/>
      {reacting && <polygon points="35,0 37,9 35,5 33,9" fill="#ffd700" opacity="0.7"/>}
    </svg>
  );
}

function JudgeMascot({ reacting }: { reacting: boolean }) {
  return (
    <svg width="70" height="80" viewBox="0 0 70 80" fill="none">
      <rect x="12" y="46" width="46" height="30" rx="5" fill="#3d1a05"/>
      <rect x="12" y="46" width="46" height="8" rx="4" fill="#5c2a0a"/>
      <rect x="12" y="46" width="46" height="2.5" fill="#c9a227" opacity="0.7"/>
      <rect x="22" y="52" width="26" height="10" rx="2" fill="#2a1106"/>
      <text x="35" y="59.5" textAnchor="middle" fill="#c9a227" fontSize="5.5" fontFamily="Georgia, serif" fontWeight="bold">JUDGE</text>
      <circle cx="35" cy="26" r="16" fill="#d4956a"/>
      <path d="M19 24 Q20 10 35 14 Q50 10 51 24 Q44 14 35 16 Q26 14 19 24Z" fill="#f5f0e8"/>
      <path d="M19 24 Q17 31 19 38" stroke="#f5f0e8" strokeWidth="6" strokeLinecap="round" fill="none"/>
      <path d="M51 24 Q53 31 51 38" stroke="#f5f0e8" strokeWidth="6" strokeLinecap="round" fill="none"/>
      <circle cx="29" cy="27" r="3.5" fill="white"/><circle cx="41" cy="27" r="3.5" fill="white"/>
      <circle cx="29.5" cy="27.3" r="2.2" fill="#1a0a0a"/><circle cx="41.5" cy="27.3" r="2.2" fill="#1a0a0a"/>
      <ellipse cx="35" cy="32" rx="2.5" ry="1.6" fill="#c0785a"/>
      <path d="M30 36 Q35 40 40 36" stroke={reacting ? "#c9a227" : "#8b4513"} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {reacting && (
        <g transform="translate(48,42) rotate(-20)">
          <rect x="-1.5" y="0" width="3" height="14" rx="1" fill="#8b4513"/>
          <rect x="-6" y="-3" width="13" height="6" rx="2" fill="#5c2a0a"/>
        </g>
      )}
    </svg>
  );
}

function IslandMascot({ islandId, reacting }: { islandId: string; reacting: boolean }) {
  switch (islandId) {
    case "education": return <OwlMascot reacting={reacting} />;
    case "health":    return <DoctorMascot reacting={reacting} />;
    case "safety":    return <ShieldMascot reacting={reacting} />;
    case "identity":  return <StarMascot reacting={reacting} />;
    case "courtroom": return <JudgeMascot reacting={reacting} />;
    default:          return <OwlMascot reacting={reacting} />;
  }
}

/* ── Thematic Scene Backgrounds (brief phase) ── */
function CourtroomScene() {
  return (
    <svg width="320" height="185" viewBox="0 0 320 185" fill="none" style={{ display: "block" }}>
      <rect width="320" height="185" fill="#0d0704"/>
      <rect x="0" y="0" width="320" height="108" fill="#1c0c04"/>
      {[53, 106, 159, 212, 267].map((x) => (
        <rect key={x} x={x - 0.5} y="0" width="1.5" height="108" fill="#2d1605" opacity="0.8"/>
      ))}
      <rect x="0" y="90" width="320" height="5" fill="#3d1e08"/>
      <rect x="0" y="90" width="320" height="1.5" fill="#c9a227" opacity="0.45"/>
      <rect x="108" y="6" width="104" height="72" rx="3" fill="#1e0d03"/>
      <rect x="111" y="9" width="98" height="66" rx="2" fill="#2a1106"/>
      <rect x="114" y="12" width="92" height="60" rx="2" fill="#1e0d03" opacity="0.7"/>
      <rect x="128" y="18" width="64" height="14" rx="2" fill="#3d1e08"/>
      <rect x="130" y="20" width="60" height="10" rx="1.5" fill="#2a1106"/>
      <text x="160" y="28" textAnchor="middle" fill="#c9a227" fontSize="6" fontFamily="Georgia, serif" fontWeight="bold">THE COURT</text>
      <text x="160" y="58" textAnchor="middle" fontSize="18" fill="#c9a227" opacity="0.9">⚖️</text>
      <rect x="96" y="72" width="128" height="8" rx="1.5" fill="#4a2208"/>
      <rect x="88" y="58" width="144" height="18" rx="3" fill="#5c2a0a"/>
      <rect x="88" y="58" width="144" height="4" rx="2" fill="#8b4513"/>
      <rect x="88" y="58" width="144" height="1.5" fill="#c9a227" opacity="0.6"/>
      <rect x="91" y="61" width="138" height="13" rx="1.5" fill="#3d1a05"/>
      <rect x="88" y="76" width="144" height="1.5" fill="#c9a227" opacity="0.35"/>
      <rect x="124" y="64" width="72" height="8" rx="1.5" fill="#2a1106"/>
      <rect x="126" y="65" width="68" height="6" rx="1" fill="#1e0d03"/>
      <text x="160" y="70.5" textAnchor="middle" fill="#c9a227" fontSize="4.5" fontFamily="Georgia, serif">HON. JUDGE</text>
      <g transform="translate(218,59) rotate(-25)">
        <rect x="-1" y="0" width="2.5" height="14" rx="1" fill="#6b3010"/>
        <rect x="-5.5" y="-2" width="12" height="5.5" rx="1.5" fill="#3d1a05"/>
        <rect x="-5.5" y="-2" width="4" height="5.5" rx="1" fill="#2a1106"/>
      </g>
      <ellipse cx="160" cy="52" rx="12" ry="9" fill="#120802"/>
      <rect x="0" y="108" width="320" height="77" fill="#6b3a10"/>
      {[113, 118, 123, 128, 133, 138, 143, 148, 153, 158, 163, 168, 173, 178].map((y) => (
        <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="#5c3010" strokeWidth="0.4" opacity="0.55"/>
      ))}
      {[40, 80, 120, 160, 200, 240, 280].map((x) => (
        <line key={x} x1={x} y1="108" x2={x} y2="185" stroke="#5c3010" strokeWidth="0.3" opacity="0.4"/>
      ))}
      <rect x="10" y="118" width="120" height="7" rx="2" fill="#8b4513"/>
      <rect x="10" y="118" width="120" height="2.5" fill="#a05226"/>
      <rect x="13" y="123" width="114" height="30" rx="1" fill="#4a2208"/>
      <rect x="13" y="124" width="114" height="26" fill="#3d1a05"/>
      <rect x="22" y="134" width="88" height="9" rx="1.5" fill="#2a1106"/>
      <text x="66" y="141" textAnchor="middle" fill="#c9a227" fontSize="5" fontFamily="Georgia, serif">PROSECUTION</text>
      <ellipse cx="55" cy="118" rx="8" ry="5" fill="#1a0a02" opacity="0.75"/>
      <ellipse cx="55" cy="113" rx="6" ry="6" fill="#241005" opacity="0.75"/>
      <ellipse cx="85" cy="118" rx="8" ry="5" fill="#1a0a02" opacity="0.7"/>
      <ellipse cx="85" cy="113" rx="6" ry="6" fill="#241005" opacity="0.7"/>
      <rect x="190" y="118" width="120" height="7" rx="2" fill="#8b4513"/>
      <rect x="190" y="118" width="120" height="2.5" fill="#a05226"/>
      <rect x="193" y="123" width="114" height="30" rx="1" fill="#4a2208"/>
      <rect x="193" y="124" width="114" height="26" fill="#3d1a05"/>
      <rect x="210" y="134" width="80" height="9" rx="1.5" fill="#2a1106"/>
      <text x="250" y="141" textAnchor="middle" fill="#c9a227" fontSize="5" fontFamily="Georgia, serif">DEFENSE</text>
      <ellipse cx="235" cy="118" rx="8" ry="5" fill="#1a0a02" opacity="0.7"/>
      <ellipse cx="235" cy="113" rx="6" ry="6" fill="#241005" opacity="0.7"/>
      <ellipse cx="265" cy="118" rx="8" ry="5" fill="#1a0a02" opacity="0.75"/>
      <ellipse cx="265" cy="113" rx="6" ry="6" fill="#241005" opacity="0.75"/>
      <rect x="133" y="108" width="54" height="77" fill="#5c3010" opacity="0.5"/>
      <rect x="0" y="163" width="320" height="5" rx="2" fill="#7a3d0f"/>
      <rect x="0" y="163" width="320" height="2" fill="#8b4513"/>
      {[18, 55, 92, 130, 170, 210, 248, 285, 310].map((x) => (
        <rect key={x} x={x} y="156" width="3" height="12" rx="1" fill="#7a3d0f"/>
      ))}
      <rect x="0" y="168" width="320" height="17" fill="#2d1205"/>
      <rect x="3" y="169" width="314" height="10" rx="2" fill="#3d1a05"/>
      {[22, 52, 82, 112, 142, 178, 208, 238, 268, 298].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="169" rx="8" ry="4.5" fill="#1a0a02" opacity="0.85"/>
          <ellipse cx={x} cy="164" rx="6" ry="6.5" fill="#241005" opacity="0.85"/>
        </g>
      ))}
      <ellipse cx="160" cy="60" rx="90" ry="50" fill="rgba(245,230,170,0.04)"/>
    </svg>
  );
}

/* ── Law Spotlight Modal ── */
interface LawSpotlightProps {
  islandId: string;
  missionNum: number;
  questionNum: number;
  optionIdx: number;
  isCorrect: boolean;
  onDismiss: () => void;
}

function LawSpotlight({ islandId, missionNum, questionNum, optionIdx, isCorrect, onDismiss }: LawSpotlightProps) {
  const law = taskLaws[islandId]?.[missionNum]?.[questionNum]?.[optionIdx];
  const theme = ISLAND_THEMES[islandId] ?? ISLAND_THEMES.education;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 8000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(5,2,15,0.82)",
        backdropFilter: "blur(8px)",
        padding: "1rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          borderRadius: "1.5rem",
          overflow: "hidden",
          boxShadow: `0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px ${theme.accent}40`,
          animation: "lawCardIn 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards",
          background: "linear-gradient(160deg, #12091e 0%, #1a0f2e 100%)",
        }}
      >
        {/* Result banner */}
        <div
          style={{
            padding: "1rem 1.25rem",
            background: isCorrect
              ? "linear-gradient(135deg, rgba(34,197,94,0.25), rgba(34,197,94,0.1))"
              : "linear-gradient(135deg, rgba(239,68,68,0.22), rgba(239,68,68,0.08))",
            borderBottom: `1px solid ${isCorrect ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.25)"}`,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 32 }}>{isCorrect ? "✅" : "❌"}</span>
          <div>
            <p style={{
              fontFamily: "'Press Start 2P', monospace",
              fontSize: 10,
              color: isCorrect ? "#86efac" : "#fca5a5",
              margin: 0,
              lineHeight: 1.5,
            }}>
              {isCorrect ? "CORRECT! Well done!" : "Not quite — here's why:"}
            </p>
          </div>
        </div>

        {/* Law content */}
        <div style={{ padding: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14 }}>
            <span style={{ fontSize: 28, flexShrink: 0 }}>{law?.emoji ?? "📜"}</span>
            <div>
              <p style={{
                margin: 0,
                fontSize: 10,
                fontFamily: "'Press Start 2P', monospace",
                color: theme.accent,
                lineHeight: 1.6,
                letterSpacing: "0.02em",
              }}>
                {law?.law ?? "Legal Spotlight"}
              </p>
            </div>
          </div>

          <div
            style={{
              borderRadius: "1rem",
              padding: "0.9rem 1rem",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <BookOpen size={13} color={theme.accent} />
              <p style={{ margin: 0, fontSize: 9, fontWeight: 800, color: theme.accent, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                What it means
              </p>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#e2d9f3", lineHeight: 1.65, fontWeight: 500 }}>
              {law?.explanation ?? "This option is covered by an important law protecting children's rights."}
            </p>
          </div>

          <div
            style={{
              borderRadius: "1rem",
              padding: "0.85rem 1rem",
              background: `${theme.glow}`,
              border: `1px solid ${theme.accent}40`,
            }}
          >
            <p style={{ margin: "0 0 4px 0", fontSize: 9, fontWeight: 800, color: theme.accent, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Why it matters here
            </p>
            <p style={{ margin: 0, fontSize: 13, color: "#f0e8ff", lineHeight: 1.65, fontWeight: 500 }}>
              {law?.relevance ?? "Understanding this law helps you know your rights!"}
            </p>
          </div>
        </div>

        {/* Got it button */}
        <div style={{ padding: "0 1.25rem 1.25rem" }}>
          <button
            onClick={onDismiss}
            style={{
              width: "100%",
              padding: "0.9rem",
              borderRadius: "0.875rem",
              border: "none",
              cursor: "pointer",
              fontFamily: "'Press Start 2P', monospace",
              fontSize: 11,
              fontWeight: 900,
              color: "white",
              background: `linear-gradient(135deg, ${theme.accent}, ${isCorrect ? "#22c55e" : "#a855f7"})`,
              boxShadow: `0 6px 24px ${theme.glow}`,
              transition: "transform 0.1s",
            }}
            onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.97)")}
            onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            GOT IT! →
          </button>
        </div>
      </div>

      <style>{`
        @keyframes lawCardIn {
          from { opacity: 0; transform: scale(0.88) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default function QuizScreen() {
  const { islandId, missionId } = useParams<{ islandId: string; missionId: string }>();
  const [, navigate] = useLocation();
  const { addXP, completeMission, completedMissions, unlockIsland, isIslandUnlocked } = useGame();
  const { user, profile } = useAuth();

  const islandIdx = islands.findIndex((i) => i.id === islandId);
  const island = islands[islandIdx];
  const missionNum = parseInt(missionId ?? "0", 10);
  const missionIdx = island?.missions.findIndex((m) => m.id === missionNum) ?? -1;
  const mission = island?.missions[missionIdx];
  const questions = mission?.questions ?? [];
  const isCourtroom = islandId === "courtroom";
  const theme = ISLAND_THEMES[islandId ?? "education"] ?? ISLAND_THEMES.education;

  const { muted, toggleMute, playCorrect, playWrong } = useGameAudio();

  const [phase, setPhase]               = useState<Phase>("brief");
  const [current, setCurrent]           = useState(0);
  const [selected, setSelected]         = useState<number | null>(null);
  const [answerStates, setAnswerStates] = useState<AnswerState[]>([]);
  const [score, setScore]               = useState(0);
  const [xpPopups, setXpPopups]         = useState<XPPopup[]>([]);
  const [coinPopups, setCoinPopups]     = useState<CoinPopup[]>([]);
  const [popupCtr, setPopupCtr]         = useState(0);
  const [locked, setLocked]             = useState(false);
  const [screenFlash, setScreenFlash]   = useState<"" | "green" | "red">("");
  const [unlockedNext, setUnlockedNext] = useState<string | null>(null);
  const [lawSpotlight, setLawSpotlight] = useState<{ optionIdx: number; isCorrect: boolean } | null>(null);
  const scoreRef = useRef(0);
  const pendingAdvance = useRef<(() => void) | null>(null);

  useEffect(() => {
    setPhase("brief"); setCurrent(0); scoreRef.current = 0; setScore(0);
    setSelected(null); setLocked(false); setAnswerStates([]); setUnlockedNext(null);
    setScreenFlash(""); setXpPopups([]); setCoinPopups([]); setLawSpotlight(null);
  }, [islandId, missionId]);

  const q = questions[current];

  const hasNextMission = missionIdx >= 0 && missionIdx < (island?.missions.length ?? 0) - 1;
  const nextMission = hasNextMission ? island.missions[missionIdx + 1] : null;

  const unlockIdx = UNLOCK_ORDER.indexOf(islandId ?? "");
  const nextIslandId = unlockIdx >= 0 && unlockIdx < UNLOCK_ORDER.length - 1 ? UNLOCK_ORDER[unlockIdx + 1] : null;
  const nextIsland = nextIslandId ? islands.find((i) => i.id === nextIslandId) : null;

  const autoNavActive = phase === "result" && !!nextMission;
  const countdown = useCountdown(5, autoNavActive);
  const { displayed: briefText, done: briefDone } = useTypewriter(mission?.brief.intro ?? "", 20);

  useEffect(() => {
    if (q) { setAnswerStates(new Array(q.options.length).fill("idle")); setSelected(null); setLocked(false); }
  }, [current, q]);

  useEffect(() => {
    if (autoNavActive && countdown === 0 && nextMission) {
      navigate(`/island/${islandId}/mission/${nextMission.id}`);
    }
  }, [countdown, autoNavActive, nextMission, navigate, islandId]);

  function allDone(extraKey: string) {
    if (!island) return false;
    return island.missions.every((m) => {
      const k = `${islandId}-${m.id}`;
      return k === extraKey || completedMissions.has(k);
    });
  }

  function handleAnswer(idx: number) {
    if (locked || selected !== null) return;
    setLocked(true); setSelected(idx);
    const correct = idx === q.correctIndex;
    setAnswerStates(q.options.map((_, i) => {
      if (i === idx) return correct ? "correct" : "wrong";
      if (!correct && i === q.correctIndex) return "correct";
      return "idle";
    }));
    if (correct) {
      playCorrect();
      scoreRef.current += 1;
      setScore(scoreRef.current);
      addXP(XP_PER_CORRECT);
      const id = popupCtr; setPopupCtr((n) => n + 1);
      const x = Math.random() * 60 + 20, y = 30;
      setXpPopups((p) => [...p, { id, x, y }]);
      setCoinPopups((p) => [...p, { id, x: x + 10, y }]);
      setTimeout(() => { setXpPopups((p) => p.filter((e) => e.id !== id)); setCoinPopups((p) => p.filter((e) => e.id !== id)); }, 1300);
      setScreenFlash("green"); setTimeout(() => setScreenFlash(""), 500);
    } else {
      playWrong();
      setScreenFlash("red"); setTimeout(() => setScreenFlash(""), 500);
    }

    /* Store the "advance" logic to run when law spotlight is dismissed */
    pendingAdvance.current = () => {
      if (current + 1 < questions.length) {
        setCurrent((c) => c + 1);
      } else {
        const key = `${islandId}-${missionId}`;
        completeMission(key);
        if (!hasNextMission && nextIslandId && !isIslandUnlocked(nextIslandId) && allDone(key)) {
          unlockIsland(nextIslandId); setUnlockedNext(nextIslandId);
        }
        setPhase("result");
        if (user) {
          const now = new Date().toISOString();
          supabase.from("progress").upsert({
            user_id: user.id, mission_id: key, task_id: key,
            completed: true, completed_at: now,
          }, { onConflict: "user_id,mission_id" }).then(() => {});
          supabase.from("scores").insert({
            user_id: user.id, username: profile?.username ?? user.email ?? "Hero",
            mission_id: key, score: scoreRef.current, created_at: now,
          }).then(() => {});
        }
      }
    };

    /* Show law spotlight after a brief pause for feedback colours */
    setTimeout(() => setLawSpotlight({ optionIdx: idx, isCorrect: correct }), 700);
  }

  function handleLawDismiss() {
    setLawSpotlight(null);
    if (pendingAdvance.current) {
      pendingAdvance.current();
      pendingAdvance.current = null;
    }
  }

  if (!mission || questions.length === 0) return (
    <div className="game-bg w-full h-screen flex items-center justify-center">
      <p className="text-purple-300 font-bold">Mission not found</p>
    </div>
  );

  const rank = getRank(score, questions.length);

  /* ─────────────── BRIEF PHASE ─────────────── */
  if (phase === "brief") {
    return (
      <div className="game-bg w-full min-h-screen">
        <Starfield />
        {screenFlash && (
          <div className={`fixed inset-0 z-50 pointer-events-none ${screenFlash === "green" ? "bg-green-500 screen-flash-green" : "bg-red-500 screen-flash-red"}`}/>
        )}
        <div className="relative z-10 page-enter flex flex-col max-w-lg mx-auto px-4">
          <div className="flex items-center gap-3 pt-5 pb-4">
            <button onClick={() => navigate(`/island/${islandId}`)} className="rounded-lg p-2 btn-game"
              style={{ background:"rgba(168,85,247,0.2)", border:"1px solid rgba(168,85,247,0.3)", color:"#c084fc" }}>
              <ArrowLeft size={18}/>
            </button>
            <div>
              <p className="text-[9px] font-black text-purple-400 uppercase" style={{ fontFamily:"'Press Start 2P', monospace" }}>{island.name}</p>
              <p className="text-sm font-black text-white">{mission.title}</p>
            </div>
          </div>

          {isCourtroom && (
            <div className="flex flex-col items-center mb-3 gap-2">
              <div className="w-full overflow-hidden rounded-xl" style={{ border:"1px solid rgba(201,162,39,0.3)", boxShadow:"0 0 32px rgba(201,162,39,0.15)" }}>
                <CourtroomScene />
              </div>
              <p className="text-xs text-yellow-300 font-bold text-center" style={{ fontFamily:"'Press Start 2P', monospace", fontSize: 9 }}>
                ORDER IN THE COURT!
              </p>
            </div>
          )}

          <div className="game-card overflow-hidden">
            <div className="px-5 py-5 flex flex-col items-center text-center gap-3"
              style={{ background: isCourtroom ? "linear-gradient(135deg,#1a1200,#3d2e00)" : "linear-gradient(135deg,#4c1d95,#7c3aed,#9333ea)", borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-4xl"
                style={{ background:"rgba(255,255,255,0.1)" }}>
                {isCourtroom ? "⚖️" : "📋"}
              </div>
              <h3 className="font-black text-white" style={{ fontFamily:"'Press Start 2P', monospace", fontSize:11 }}>
                {isCourtroom ? "CASE BRIEF" : "MISSION BRIEF"}
              </h3>
              <p className="text-sm text-white/80 leading-relaxed max-w-sm min-h-[3rem]">
                {briefText}
                {!briefDone && <span className="cursor-blink text-purple-300">█</span>}
              </p>
            </div>

            <div className="px-5 py-4">
              <p className="text-[9px] font-black uppercase tracking-widest mb-3 text-purple-400"
                style={{ fontFamily:"'Press Start 2P', monospace" }}>
                {isCourtroom ? "⚖️ LEGAL FACTS" : "📌 WHAT YOU'LL LEARN"}
              </p>
              <div className="space-y-2.5">
                {mission.brief.facts.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black"
                      style={{ background:"linear-gradient(135deg,#7c3aed,#a855f7)", color:"white" }}>
                      {i + 1}
                    </div>
                    <p className="text-xs font-semibold leading-relaxed text-purple-100">{f}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl px-4 py-3 flex items-start gap-3"
                style={{ background:"rgba(245,158,11,0.12)", border:"1px solid rgba(245,158,11,0.3)" }}>
                <Lightbulb size={16} style={{ color:"#f59e0b", flexShrink:0, marginTop:1 }}/>
                <p className="text-xs font-semibold text-yellow-200">{mission.brief.tip}</p>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button
                onClick={() => setPhase("quiz")}
                className="w-full rounded-xl py-4 font-black text-white flex items-center justify-center gap-2 btn-game"
                style={{
                  background: isCourtroom ? "linear-gradient(135deg,#b45309,#d97706)" : "linear-gradient(135deg,#7c3aed,#ec4899)",
                  boxShadow: isCourtroom ? "0 6px 20px rgba(180,83,9,0.5)" : "0 6px 20px rgba(124,58,237,0.5)",
                  fontFamily:"'Press Start 2P', monospace", fontSize: 10,
                }}
              >
                <Zap size={16}/>
                {isCourtroom ? "HEAR YE! BEGIN!" : "I'M READY! GO!"} <ChevronRight size={16}/>
              </button>
              <p className="text-center text-[9px] mt-2 text-purple-500">
                {questions.length} questions · +{questions.length * XP_PER_CORRECT} XP
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────── RESULT PHASE ─────────────── */
  if (phase === "result") {
    const ringCircumference = 2 * Math.PI * 18;
    return (
      <div className="game-bg w-full min-h-screen">
        <Starfield />
        <div className="relative z-10 page-enter flex flex-col items-center justify-center min-h-screen px-6 py-10 text-center gap-5">
          {unlockedNext && nextIsland && (
            <div className="w-full max-w-xs rounded-2xl px-5 py-4 flex items-center gap-3 animate-bounce"
              style={{ background:"linear-gradient(135deg,#b45309,#f59e0b)", boxShadow:"0 8px 32px rgba(245,158,11,0.5)" }}>
              <span className="text-3xl celebrate">🔓</span>
              <div className="text-left">
                <p className="text-xs font-black text-white" style={{ fontFamily:"'Press Start 2P', monospace", fontSize:9 }}>ISLAND UNLOCKED!</p>
                <p className="text-xs text-yellow-100">{nextIsland.emoji} {nextIsland.name} is open!</p>
              </div>
            </div>
          )}
          <div className="text-7xl celebrate">{rank.emoji}</div>
          <h2 className="font-black" style={{ fontFamily:"'Press Start 2P', monospace", fontSize:14, color: rank.color }}>{rank.title}</h2>
          <div className="game-card px-8 py-5 flex flex-col items-center gap-2 w-full max-w-xs">
            <p className="text-5xl font-black" style={{ color: rank.color }}>{score}/{questions.length}</p>
            <p className="text-xs text-purple-300 font-semibold">Questions Correct</p>
            <div className="flex items-center gap-2 rounded-full px-4 py-1.5 mt-1"
              style={{ background:"rgba(168,85,247,0.2)", border:"1px solid rgba(168,85,247,0.3)" }}>
              <Zap size={13} style={{ color:"#a855f7" }}/>
              <span className="text-sm font-black text-purple-300">+{score * XP_PER_CORRECT} XP</span>
            </div>
          </div>
          {nextMission && (
            <div className="flex flex-col items-center gap-2">
              <div className="relative w-12 h-12">
                <svg width="48" height="48" style={{ transform:"rotate(-90deg)" }}>
                  <circle cx="24" cy="24" r="18" fill="none" stroke="rgba(168,85,247,0.2)" strokeWidth="4"/>
                  <circle cx="24" cy="24" r="18" fill="none" stroke="#a855f7" strokeWidth="4"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={(1 - countdown/5) * ringCircumference}
                    strokeLinecap="round"/>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-black text-purple-300" style={{ fontSize:14 }}>{countdown}</div>
              </div>
              <p className="text-xs text-purple-400 font-semibold">Auto-next in {countdown}s…</p>
            </div>
          )}
          <div className="flex flex-col w-full max-w-xs gap-3">
            {nextMission && (
              <button
                onClick={() => navigate(`/island/${islandId}/mission/${nextMission.id}`)}
                className="w-full rounded-xl px-6 py-4 font-black text-sm text-white btn-game"
                style={{ background:"linear-gradient(135deg,#7c3aed,#ec4899)", boxShadow:"0 6px 20px rgba(124,58,237,0.5)", fontFamily:"'Press Start 2P', monospace", fontSize:9 }}>
                NEXT: {nextMission.title.toUpperCase()} →
              </button>
            )}
            {!hasNextMission && nextIsland && (
              <button
                onClick={() => navigate(`/island/${nextIsland.id}`)}
                className="w-full rounded-xl px-6 py-4 font-black text-white btn-game"
                style={{ background:"linear-gradient(135deg,#b45309,#f59e0b)", boxShadow:"0 6px 20px rgba(245,158,11,0.5)", fontFamily:"'Press Start 2P', monospace", fontSize:9 }}>
                {nextIsland.emoji} NEXT ISLAND →
              </button>
            )}
            {!hasNextMission && !nextIsland && (
              <button onClick={() => navigate("/")} className="w-full rounded-xl px-6 py-4 font-black text-white btn-game"
                style={{ background:"linear-gradient(135deg,#b45309,#f59e0b)", boxShadow:"0 6px 20px rgba(245,158,11,0.5)", fontFamily:"'Press Start 2P', monospace", fontSize:9 }}>
                🏆 ALL DONE! MAP
              </button>
            )}
            <div className="flex gap-2">
              <button onClick={() => { setCurrent(0); scoreRef.current=0; setScore(0); setPhase("brief"); setSelected(null); setLocked(false); setAnswerStates([]); setLawSpotlight(null); }}
                className="flex-1 rounded-xl py-3 font-black text-xs btn-game"
                style={{ background:"rgba(168,85,247,0.2)", color:"#c084fc", border:"1px solid rgba(168,85,247,0.3)" }}>
                ↩ RETRY
              </button>
              <button onClick={() => navigate(`/island/${islandId}`)} className="flex-1 rounded-xl py-3 font-black text-xs btn-game"
                style={{ background:"rgba(168,85,247,0.2)", color:"#c084fc", border:"1px solid rgba(168,85,247,0.3)" }}>
                🗺️ ISLAND
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────── QUIZ PHASE ─────────────── */
  const progress = ((current + (selected !== null ? 1 : 0)) / questions.length) * 100;

  return (
    <div className="w-full min-h-screen" style={{ background: theme.bg }}>
      <FloatingParticles islandId={islandId ?? "education"} />

      {screenFlash && (
        <div className={`fixed inset-0 z-50 pointer-events-none ${screenFlash === "green" ? "bg-green-500 screen-flash-green" : "bg-red-500 screen-flash-red"}`}/>
      )}

      {lawSpotlight && (
        <LawSpotlight
          islandId={islandId ?? "education"}
          missionNum={missionNum}
          questionNum={current + 1}
          optionIdx={lawSpotlight.optionIdx}
          isCorrect={lawSpotlight.isCorrect}
          onDismiss={handleLawDismiss}
        />
      )}

      {xpPopups.map((p) => (
        <div key={p.id} className="xp-float fixed z-40 font-black text-base pointer-events-none"
          style={{ left:`${p.x}%`, top:`${p.y}%`, color: theme.accent, textShadow:`0 0 12px ${theme.glow}`, fontFamily:"'Press Start 2P', monospace", fontSize:11 }}>
          +{XP_PER_CORRECT}XP!
        </div>
      ))}
      {coinPopups.map((p) => (
        <div key={p.id} className="coin-pop fixed z-40 pointer-events-none text-2xl"
          style={{ left:`${p.x + 8}%`, top:`${p.y + 5}%` }}>🪙</div>
      ))}

      <div className="relative z-10 page-enter min-h-screen flex flex-col">
        {/* Top bar */}
        <div style={{
          background: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${theme.accent}25`,
          padding: "0.6rem 1rem",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}>
          <button onClick={() => setPhase("brief")} className="rounded-lg p-2 btn-game"
            style={{ background:"rgba(255,255,255,0.08)", border:`1px solid ${theme.accent}40`, color: theme.accent, flexShrink: 0 }}>
            <ArrowLeft size={17}/>
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontFamily: "'Press Start 2P', monospace",
              fontSize: 8,
              color: theme.accent,
              margin: "0 0 5px 0",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}>
              {island.emoji} {mission.title}
            </p>
            <div style={{ height: 6, borderRadius: 6, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                borderRadius: 6,
                width: `${progress}%`,
                background: `linear-gradient(90deg, ${theme.accent}, #ec4899)`,
                boxShadow: `0 0 8px ${theme.glow}`,
                transition: "width 0.5s ease",
              }}/>
            </div>
          </div>
          <div style={{
            borderRadius: 8,
            padding: "4px 10px",
            background: `${theme.glow}`,
            border: `1px solid ${theme.accent}50`,
            color: theme.accent,
            fontFamily: "'Press Start 2P', monospace",
            fontSize: 9,
            flexShrink: 0,
          }}>
            {score}/{questions.length}
          </div>
          <button
            onClick={toggleMute}
            title={muted ? "Unmute" : "Mute"}
            style={{
              background: "rgba(255,255,255,0.08)",
              border: `1px solid ${theme.accent}40`,
              borderRadius: 8,
              padding: "6px 8px",
              color: theme.accent,
              cursor: "pointer",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
            }}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>

        {/* Main quiz area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "1rem", maxWidth: 480, margin: "0 auto", width: "100%" }}>

          {/* Question counter + mascot row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}>
              <div style={{
                background: `linear-gradient(135deg, ${theme.accent}, #7c3aed)`,
                borderRadius: "0.625rem",
                padding: "6px 12px",
                fontFamily: "'Press Start 2P', monospace",
                fontSize: 9,
                color: "white",
                boxShadow: `0 4px 16px ${theme.glow}`,
              }}>
                Q{current + 1} / {questions.length}
              </div>
              <div style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "0.625rem",
                padding: "5px 10px",
                fontSize: 11,
                color: "rgba(255,255,255,0.6)",
                fontWeight: 600,
              }}>
                {isCourtroom ? "⚖️ Court Case" : island.emoji + " " + island.name}
              </div>
            </div>

            {/* Mascot */}
            <div style={{
              filter: `drop-shadow(0 4px 16px ${theme.glow})`,
              transform: selected !== null ? "scale(1.08)" : "scale(1)",
              transition: "transform 0.3s ease",
            }}>
              <IslandMascot islandId={islandId ?? "education"} reacting={selected !== null} />
            </div>
          </div>

          {/* Question card */}
          <div style={{
            borderRadius: "1.25rem",
            padding: "1.25rem",
            background: "rgba(255,255,255,0.05)",
            border: `1.5px solid ${theme.accent}35`,
            boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)`,
            backdropFilter: "blur(12px)",
            marginBottom: "1rem",
          }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: `${theme.glow}`,
              border: `1px solid ${theme.accent}50`,
              borderRadius: "0.5rem",
              padding: "4px 10px",
              marginBottom: "0.75rem",
            }}>
              <span style={{ fontSize: 14 }}>{island.emoji}</span>
              <span style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 7, color: theme.accent }}>QUESTION {current + 1}</span>
            </div>
            <p style={{
              fontSize: 14,
              fontWeight: 700,
              color: "white",
              lineHeight: 1.65,
              margin: 0,
            }}>
              {q.question}
            </p>
          </div>

          {/* Answers — 2×2 grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
            {q.options.map((opt, i) => {
              const state = answerStates[i] ?? "idle";
              const isCorrectState = state === "correct";
              const isWrongState = state === "wrong";
              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={locked}
                  className={`btn-game ${isCorrectState ? "answer-correct" : isWrongState ? "answer-wrong" : ""}`}
                  style={{
                    borderRadius: "0.875rem",
                    padding: "0.875rem 0.75rem",
                    textAlign: "left",
                    fontSize: 12,
                    fontWeight: 700,
                    lineHeight: 1.4,
                    cursor: locked ? "not-allowed" : "pointer",
                    border: isCorrectState
                      ? "2px solid #22c55e"
                      : isWrongState
                      ? "2px solid #ef4444"
                      : `1.5px solid ${theme.accent}30`,
                    background: isCorrectState
                      ? "rgba(34,197,94,0.16)"
                      : isWrongState
                      ? "rgba(239,68,68,0.14)"
                      : "rgba(255,255,255,0.05)",
                    color: isCorrectState ? "#86efac" : isWrongState ? "#fca5a5" : "#e2d9f3",
                    boxShadow: isCorrectState
                      ? "0 0 20px rgba(34,197,94,0.3)"
                      : isWrongState
                      ? "0 0 20px rgba(239,68,68,0.25)"
                      : `0 2px 8px rgba(0,0,0,0.3)`,
                    transition: "all 0.2s ease",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    marginRight: 7,
                    fontSize: 10,
                    fontWeight: 900,
                    background: isCorrectState
                      ? "rgba(34,197,94,0.3)"
                      : isWrongState
                      ? "rgba(239,68,68,0.3)"
                      : `${theme.glow}`,
                    color: isCorrectState ? "#86efac" : isWrongState ? "#fca5a5" : theme.accent,
                    fontFamily: "'Press Start 2P', monospace",
                    verticalAlign: "middle",
                    flexShrink: 0,
                  }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Hint strip */}
          <div style={{
            marginTop: "0.875rem",
            borderRadius: "0.75rem",
            padding: "0.6rem 0.875rem",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}>
            <span style={{ fontSize: 14 }}>💡</span>
            <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.45)", fontWeight: 500 }}>
              {selected !== null
                ? "Tap 'GOT IT!' on the law card to continue →"
                : "Choose wisely — after each answer, you'll learn the real law behind it!"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
