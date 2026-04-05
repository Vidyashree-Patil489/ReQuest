import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Zap, Lightbulb, ChevronRight } from "lucide-react";
import Starfield from "@/components/Starfield";
import { islands, XP_PER_CORRECT, UNLOCK_ORDER } from "@/data/quizData";
import { useGame } from "@/context/GameContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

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

/* Typewriter hook */
function useTypewriter(text: string, speed = 22) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(id); setDone(true); }
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return { displayed, done };
}

/* Countdown hook — returns seconds remaining */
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

/* Full courtroom scene illustration */
function CourtroomScene() {
  return (
    <svg width="320" height="185" viewBox="0 0 320 185" fill="none" style={{ display: "block" }}>
      {/* Background fill */}
      <rect width="320" height="185" fill="#0d0704"/>

      {/* === BACK WALL — dark wood paneling === */}
      <rect x="0" y="0" width="320" height="108" fill="#1c0c04"/>
      {/* Vertical wall panel dividers */}
      {[53, 106, 159, 212, 267].map((x) => (
        <rect key={x} x={x - 0.5} y="0" width="1.5" height="108" fill="#2d1605" opacity="0.8"/>
      ))}
      {/* Horizontal wainscoting rail */}
      <rect x="0" y="90" width="320" height="5" fill="#3d1e08"/>
      <rect x="0" y="90" width="320" height="1.5" fill="#c9a227" opacity="0.45"/>

      {/* === JUDGE'S BENCH (elevated, center-back) === */}
      {/* Tall back panel / high bench surround */}
      <rect x="108" y="6" width="104" height="72" rx="3" fill="#1e0d03"/>
      <rect x="111" y="9" width="98" height="66" rx="2" fill="#2a1106"/>
      {/* Decorative frame on back panel */}
      <rect x="114" y="12" width="92" height="60" rx="2" fill="#1e0d03" opacity="0.7"/>
      {/* "THE COURT" text plaque */}
      <rect x="128" y="18" width="64" height="14" rx="2" fill="#3d1e08"/>
      <rect x="130" y="20" width="60" height="10" rx="1.5" fill="#2a1106"/>
      <text x="160" y="28" textAnchor="middle" fill="#c9a227" fontSize="6" fontFamily="Georgia, serif" fontWeight="bold">THE COURT</text>
      {/* Scales of justice emblem */}
      <text x="160" y="58" textAnchor="middle" fontSize="18" fill="#c9a227" opacity="0.9">⚖️</text>
      {/* Judge's elevated platform step */}
      <rect x="96" y="72" width="128" height="8" rx="1.5" fill="#4a2208"/>
      <rect x="96" y="72" width="128" height="3" fill="#6b3010"/>
      {/* Judge's desk surface */}
      <rect x="88" y="58" width="144" height="18" rx="3" fill="#5c2a0a"/>
      <rect x="88" y="58" width="144" height="4" rx="2" fill="#8b4513"/>
      {/* Desk gold trim top */}
      <rect x="88" y="58" width="144" height="1.5" fill="#c9a227" opacity="0.6"/>
      {/* Desk front face */}
      <rect x="91" y="61" width="138" height="13" rx="1.5" fill="#3d1a05"/>
      {/* Gold trim bottom of desk */}
      <rect x="88" y="76" width="144" height="1.5" fill="#c9a227" opacity="0.35"/>
      {/* Judge nameplate */}
      <rect x="124" y="64" width="72" height="8" rx="1.5" fill="#2a1106"/>
      <rect x="126" y="65" width="68" height="6" rx="1" fill="#1e0d03"/>
      <text x="160" y="70.5" textAnchor="middle" fill="#c9a227" fontSize="4.5" fontFamily="Georgia, serif">HON. JUDGE</text>
      {/* Gavel on desk */}
      <g transform="translate(218,59) rotate(-25)">
        <rect x="-1" y="0" width="2.5" height="14" rx="1" fill="#6b3010"/>
        <rect x="-5.5" y="-2" width="12" height="5.5" rx="1.5" fill="#3d1a05"/>
        <rect x="-5.5" y="-2" width="4" height="5.5" rx="1" fill="#2a1106"/>
      </g>
      {/* Judge silhouette (partially visible behind bench) */}
      <ellipse cx="160" cy="52" rx="12" ry="9" fill="#120802"/>
      <rect x="149" y="51" width="22" height="6" rx="1.5" fill="#f5f0e8" opacity="0.2"/>

      {/* === WITNESS STAND (left of judge bench) === */}
      {/* Stand railing posts */}
      <rect x="14" y="60" width="2.5" height="48" rx="1" fill="#7a3d0f"/>
      <rect x="74" y="60" width="2.5" height="48" rx="1" fill="#7a3d0f"/>
      {/* Stand top rail */}
      <rect x="12" y="58" width="66" height="6" rx="2" fill="#8b4513"/>
      <rect x="12" y="58" width="66" height="2" fill="#a05226"/>
      {/* Stand body */}
      <rect x="16" y="64" width="61" height="44" rx="1.5" fill="#4a2208"/>
      {/* Wood grain lines */}
      {[70, 76, 82, 88, 94, 100].map((y) => (
        <line key={y} x1="16" y1={y} x2="77" y2={y} stroke="#3d1a05" strokeWidth="0.5" opacity="0.5"/>
      ))}
      {/* Witness stand label */}
      <rect x="20" y="88" width="57" height="9" rx="1.5" fill="#3d1a05"/>
      <text x="48" y="95" textAnchor="middle" fill="#c9a227" fontSize="4.5" fontFamily="Georgia, serif">WITNESS</text>
      {/* Small mic on stand */}
      <rect x="45" y="62" width="2" height="8" rx="0.5" fill="#555"/>
      <ellipse cx="46" cy="62" rx="3.5" ry="2.5" fill="#444"/>

      {/* === FLOOR (wood parquet) === */}
      <rect x="0" y="108" width="320" height="77" fill="#6b3a10"/>
      {/* Floor plank lines (horizontal) */}
      {[113, 118, 123, 128, 133, 138, 143, 148, 153, 158, 163, 168, 173, 178].map((y) => (
        <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="#5c3010" strokeWidth="0.4" opacity="0.55"/>
      ))}
      {/* Floor vertical separators */}
      {[40, 80, 120, 160, 200, 240, 280].map((x) => (
        <line key={x} x1={x} y1="108" x2={x} y2="185" stroke="#5c3010" strokeWidth="0.3" opacity="0.4"/>
      ))}

      {/* === PROSECUTION TABLE (lower-left) === */}
      {/* Table top surface */}
      <rect x="10" y="118" width="120" height="7" rx="2" fill="#8b4513"/>
      <rect x="10" y="118" width="120" height="2.5" fill="#a05226"/>
      {/* Table body */}
      <rect x="13" y="123" width="114" height="30" rx="1" fill="#4a2208"/>
      {/* Front face */}
      <rect x="13" y="124" width="114" height="26" fill="#3d1a05"/>
      {/* Gold bottom trim */}
      <rect x="10" y="152" width="120" height="1.5" fill="#c9a227" opacity="0.3"/>
      {/* Nameplate */}
      <rect x="22" y="134" width="88" height="9" rx="1.5" fill="#2a1106"/>
      <text x="66" y="141" textAnchor="middle" fill="#c9a227" fontSize="5" fontFamily="Georgia, serif">PROSECUTION</text>
      {/* Papers / documents on table */}
      <rect x="16" y="115" width="14" height="10" rx="0.5" fill="#f5f0e8" opacity="0.65"/>
      <rect x="22" y="113" width="14" height="10" rx="0.5" fill="#f5f0e8" opacity="0.5"/>
      <rect x="28" y="115" width="14" height="10" rx="0.5" fill="#eee8d5" opacity="0.4"/>
      {/* Table legs */}
      <rect x="14" y="152" width="5" height="12" rx="1" fill="#3d1a05"/>
      <rect x="121" y="152" width="5" height="12" rx="1" fill="#3d1a05"/>
      {/* People silhouettes sitting at table */}
      <ellipse cx="55" cy="118" rx="8" ry="5" fill="#1a0a02" opacity="0.75"/>
      <ellipse cx="55" cy="113" rx="6" ry="6" fill="#241005" opacity="0.75"/>
      <ellipse cx="85" cy="118" rx="8" ry="5" fill="#1a0a02" opacity="0.7"/>
      <ellipse cx="85" cy="113" rx="6" ry="6" fill="#241005" opacity="0.7"/>

      {/* === DEFENSE TABLE (lower-right) === */}
      {/* Table top surface */}
      <rect x="190" y="118" width="120" height="7" rx="2" fill="#8b4513"/>
      <rect x="190" y="118" width="120" height="2.5" fill="#a05226"/>
      {/* Table body */}
      <rect x="193" y="123" width="114" height="30" rx="1" fill="#4a2208"/>
      {/* Front face */}
      <rect x="193" y="124" width="114" height="26" fill="#3d1a05"/>
      {/* Gold bottom trim */}
      <rect x="190" y="152" width="120" height="1.5" fill="#c9a227" opacity="0.3"/>
      {/* Nameplate */}
      <rect x="210" y="134" width="80" height="9" rx="1.5" fill="#2a1106"/>
      <text x="250" y="141" textAnchor="middle" fill="#c9a227" fontSize="5" fontFamily="Georgia, serif">DEFENSE</text>
      {/* Papers / documents */}
      <rect x="290" y="115" width="14" height="10" rx="0.5" fill="#f5f0e8" opacity="0.65"/>
      <rect x="282" y="113" width="14" height="10" rx="0.5" fill="#f5f0e8" opacity="0.5"/>
      {/* Table legs */}
      <rect x="194" y="152" width="5" height="12" rx="1" fill="#3d1a05"/>
      <rect x="301" y="152" width="5" height="12" rx="1" fill="#3d1a05"/>
      {/* People silhouettes */}
      <ellipse cx="235" cy="118" rx="8" ry="5" fill="#1a0a02" opacity="0.7"/>
      <ellipse cx="235" cy="113" rx="6" ry="6" fill="#241005" opacity="0.7"/>
      <ellipse cx="265" cy="118" rx="8" ry="5" fill="#1a0a02" opacity="0.75"/>
      <ellipse cx="265" cy="113" rx="6" ry="6" fill="#241005" opacity="0.75"/>

      {/* === CENTER AISLE (between tables) === */}
      <rect x="133" y="108" width="54" height="77" fill="#5c3010" opacity="0.5"/>

      {/* === BAR / RAILING separating court from gallery === */}
      <rect x="0" y="163" width="320" height="5" rx="2" fill="#7a3d0f"/>
      <rect x="0" y="163" width="320" height="2" fill="#8b4513"/>
      {/* Railing posts */}
      {[18, 55, 92, 130, 170, 210, 248, 285, 310].map((x) => (
        <rect key={x} x={x} y="156" width="3" height="12" rx="1" fill="#7a3d0f"/>
      ))}

      {/* === GALLERY / AUDIENCE PEWS === */}
      <rect x="0" y="168" width="320" height="17" fill="#2d1205"/>
      {/* Pew back */}
      <rect x="3" y="169" width="314" height="10" rx="2" fill="#3d1a05"/>
      <rect x="3" y="169" width="314" height="3.5" fill="#4a2208"/>
      {/* Seated audience silhouettes */}
      {[22, 52, 82, 112, 142, 178, 208, 238, 268, 298].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="169" rx="8" ry="4.5" fill="#1a0a02" opacity="0.85"/>
          <ellipse cx={x} cy="164" rx="6" ry="6.5" fill="#241005" opacity="0.85"/>
        </g>
      ))}

      {/* === AMBIENT LIGHTING overlay === */}
      <ellipse cx="160" cy="60" rx="90" ry="50" fill="rgba(245,230,170,0.04)"/>
      <ellipse cx="160" cy="40" rx="60" ry="30" fill="rgba(245,230,170,0.03)"/>
    </svg>
  );
}

/* Small judge icon for quiz phase header */
function JudgeIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <rect x="4" y="28" width="44" height="22" rx="3" fill="#3d1a05"/>
      <rect x="4" y="28" width="44" height="5" rx="2" fill="#5c2a0a"/>
      <rect x="4" y="28" width="44" height="1.5" fill="#c9a227" opacity="0.6"/>
      <rect x="14" y="32" width="24" height="6" rx="1.5" fill="#2a1106"/>
      <text x="26" y="37" textAnchor="middle" fill="#c9a227" fontSize="4" fontFamily="Georgia, serif">JUDGE</text>
      <circle cx="26" cy="18" r="12" fill="#d4956a"/>
      <path d="M14 16 Q15 4 26 8 Q37 4 38 16 Q32 8 26 10 Q20 8 14 16Z" fill="#f5f0e8"/>
      <path d="M14 16 Q12 22 14 27" stroke="#f5f0e8" strokeWidth="4" strokeLinecap="round" fill="none"/>
      <path d="M38 16 Q40 22 38 27" stroke="#f5f0e8" strokeWidth="4" strokeLinecap="round" fill="none"/>
      <circle cx="22" cy="18" r="2.5" fill="white"/><circle cx="30" cy="18" r="2.5" fill="white"/>
      <circle cx="22.5" cy="18.3" r="1.6" fill="#1a0a0a"/><circle cx="30.5" cy="18.3" r="1.6" fill="#1a0a0a"/>
      <ellipse cx="26" cy="22" rx="2" ry="1.3" fill="#c0785a"/>
      <path d="M22 25 Q26 28 30 25" stroke="#8b4513" strokeWidth="1" fill="none" strokeLinecap="round"/>
    </svg>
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
  const scoreRef = useRef(0);

  // ── Fix 1: Reset all quiz state when navigating to a new mission ──
  useEffect(() => {
    setPhase("brief");
    setCurrent(0);
    scoreRef.current = 0;
    setScore(0);
    setSelected(null);
    setLocked(false);
    setAnswerStates([]);
    setUnlockedNext(null);
    setScreenFlash("");
    setXpPopups([]);
    setCoinPopups([]);
  }, [islandId, missionId]);

  const q = questions[current];

  const hasNextMission = missionIdx >= 0 && missionIdx < (island?.missions.length ?? 0) - 1;
  const nextMission = hasNextMission ? island.missions[missionIdx + 1] : null;

  const unlockIdx = UNLOCK_ORDER.indexOf(islandId ?? "");
  const nextIslandId = unlockIdx >= 0 && unlockIdx < UNLOCK_ORDER.length - 1 ? UNLOCK_ORDER[unlockIdx + 1] : null;
  const nextIsland = nextIslandId ? islands.find((i) => i.id === nextIslandId) : null;

  // Auto-navigate countdown — active when there's a next mission and we're on result
  const autoNavActive = phase === "result" && !!nextMission;
  const countdown = useCountdown(5, autoNavActive);
  const { displayed: briefText, done: briefDone } = useTypewriter(mission?.brief.intro ?? "", 20);

  useEffect(() => {
    if (q) { setAnswerStates(new Array(q.options.length).fill("idle")); setSelected(null); setLocked(false); }
  }, [current, q]);

  // Auto-navigate when countdown hits 0 — goes to brief (default phase on mount)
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
      setScreenFlash("red"); setTimeout(() => setScreenFlash(""), 500);
    }
    setTimeout(() => {
      if (current + 1 < questions.length) { setCurrent((c) => c + 1); }
      else {
        const key = `${islandId}-${missionId}`;
        completeMission(key);
        if (!hasNextMission && nextIslandId && !isIslandUnlocked(nextIslandId) && allDone(key)) {
          unlockIsland(nextIslandId); setUnlockedNext(nextIslandId);
        }
        setPhase("result");
        if (user) {
          const now = new Date().toISOString();
          supabase.from("progress").upsert({
            user_id: user.id,
            mission_id: key,
            task_id: key,
            completed: true,
            completed_at: now,
          }, { onConflict: "user_id,mission_id" }).then(() => {});
          supabase.from("scores").insert({
            user_id: user.id,
            username: profile?.username ?? user.email ?? "Hero",
            mission_id: key,
            score: scoreRef.current,
            created_at: now,
          }).then(() => {});
        }
      }
    }, 1100);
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

          {/* Courtroom scene illustration — full redesign */}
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
            {/* Banner */}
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

            {/* Facts */}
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
              <button onClick={() => { setCurrent(0); scoreRef.current=0; setScore(0); setPhase("brief"); setSelected(null); setLocked(false); setAnswerStates([]); }}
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
  const progress = (current / questions.length) * 100;
  return (
    <div className="game-bg w-full min-h-screen">
      <Starfield />

      {screenFlash && (
        <div className={`fixed inset-0 z-50 pointer-events-none ${screenFlash === "green" ? "bg-green-500 screen-flash-green" : "bg-red-500 screen-flash-red"}`}/>
      )}

      {xpPopups.map((p) => (
        <div key={p.id} className="xp-float fixed z-40 font-black text-base pointer-events-none"
          style={{ left:`${p.x}%`, top:`${p.y}%`, color:"#a855f7", textShadow:"0 0 12px rgba(168,85,247,0.8)", fontFamily:"'Press Start 2P', monospace", fontSize:11 }}>
          +{XP_PER_CORRECT}XP!
        </div>
      ))}
      {coinPopups.map((p) => (
        <div key={p.id} className="coin-pop fixed z-40 pointer-events-none text-2xl"
          style={{ left:`${p.x + 8}%`, top:`${p.y + 5}%` }}>🪙</div>
      ))}

      <div className="relative z-10 page-enter">
        {/* Header */}
        <div className="hud-panel flex items-center gap-3 px-4 py-2.5">
          <button onClick={() => setPhase("brief")} className="rounded-lg p-2 btn-game"
            style={{ background:"rgba(168,85,247,0.2)", border:"1px solid rgba(168,85,247,0.3)", color:"#c084fc" }}>
            <ArrowLeft size={18}/>
          </button>
          <div className="flex-1">
            <p className="text-[9px] font-black text-purple-400 mb-1" style={{ fontFamily:"'Press Start 2P', monospace" }}>
              {isCourtroom ? "⚖️" : ""} {mission.title} · Q{current+1}/{questions.length}
            </p>
            <div className="h-3 rounded-full overflow-hidden" style={{ background:"rgba(255,255,255,0.08)", border:"1px solid rgba(168,85,247,0.2)" }}>
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width:`${progress}%`, background:"linear-gradient(90deg,#7c3aed,#ec4899)", boxShadow:"0 0 10px rgba(168,85,247,0.6)" }}/>
            </div>
          </div>
          <div className="rounded-lg px-2.5 py-1.5 font-black"
            style={{ background:"rgba(168,85,247,0.15)", border:"1px solid rgba(168,85,247,0.3)", color:"#c084fc", fontFamily:"'Press Start 2P', monospace", fontSize:9 }}>
            {score}/{questions.length}
          </div>
        </div>

        {/* Courtroom quiz header — compact judge icon */}
        {isCourtroom && (
          <div className="flex flex-col items-center pt-3 pb-1">
            <JudgeIcon />
            <p className="text-[8px] font-black text-yellow-400 mt-1" style={{ fontFamily:"'Press Start 2P', monospace" }}>JUDGE ASKS:</p>
          </div>
        )}

        <div className="max-w-lg mx-auto px-4 py-4 flex flex-col gap-4">
          {/* Question */}
          <div className="game-card p-5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3 font-black text-xs"
              style={{ background:"linear-gradient(135deg,#7c3aed,#a855f7)", color:"white", fontFamily:"'Press Start 2P', monospace" }}>
              Q{current+1}
            </div>
            <p className="text-sm font-bold leading-relaxed text-white">{q.question}</p>
          </div>

          {/* Answers 2×2 */}
          <div className="grid grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              const state = answerStates[i] ?? "idle";
              const st = state === "correct"
                ? { bg:"rgba(34,197,94,0.18)", border:"2px solid #22c55e", color:"#86efac" }
                : state === "wrong"
                ? { bg:"rgba(239,68,68,0.15)", border:"2px solid #ef4444", color:"#fca5a5" }
                : { bg:"rgba(255,255,255,0.05)", border:"1.5px solid rgba(168,85,247,0.25)", color:"#e2d9f3" };
              return (
                <button key={i} onClick={() => handleAnswer(i)} disabled={locked}
                  className={`rounded-xl p-4 text-xs font-bold text-left leading-snug btn-game ${state==="correct"?"answer-correct":state==="wrong"?"answer-wrong":""}`}
                  style={{ background:st.bg, border:st.border, color:st.color, cursor:locked?"not-allowed":"pointer",
                    boxShadow:state!=="idle" ? `0 0 20px ${state==="correct"?"rgba(34,197,94,0.35)":"rgba(239,68,68,0.3)"}` : "none" }}>
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-black mr-1.5"
                    style={{ background:state==="idle"?"rgba(168,85,247,0.2)":"transparent", color:state==="idle"?"#c084fc":st.color, verticalAlign:"middle" }}>
                    {String.fromCharCode(65+i)}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
