import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Zap, Lightbulb, ChevronRight } from "lucide-react";
import Starfield from "@/components/Starfield";
import { islands, XP_PER_CORRECT, UNLOCK_ORDER } from "@/data/quizData";
import { useGame } from "@/context/GameContext";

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

/* Courtroom judge character */
function JudgeChar() {
  return (
    <svg width="110" height="130" viewBox="0 0 120 140" fill="none">
      <rect x="10" y="90" width="100" height="50" rx="8" fill="#2d1a00"/>
      <rect x="15" y="95" width="90" height="40" rx="6" fill="#3d2500"/>
      <rect x="20" y="70" width="80" height="60" rx="10" fill="#1a0a00"/>
      <path d="M30 78 Q60 68 90 78" fill="#2d1a00"/>
      <circle cx="60" cy="50" r="28" fill="#d4956a"/>
      <path d="M32 42 Q33 12 60 20 Q87 12 88 42 Q78 25 60 28 Q42 25 32 42Z" fill="#f5f0e8"/>
      <path d="M32 42 Q29 56 33 66" stroke="#f5f0e8" strokeWidth="8" strokeLinecap="round" fill="none"/>
      <path d="M88 42 Q91 56 87 66" stroke="#f5f0e8" strokeWidth="8" strokeLinecap="round" fill="none"/>
      <circle cx="50" cy="50" r="4.5" fill="white"/><circle cx="70" cy="50" r="4.5" fill="white"/>
      <circle cx="51" cy="50.5" r="3" fill="#1a0a0a"/><circle cx="71" cy="50.5" r="3" fill="#1a0a0a"/>
      <ellipse cx="60" cy="56" rx="3" ry="2" fill="#c0785a"/>
      <path d="M52 62 Q60 68 68 62" stroke="#8b4513" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <ellipse cx="42" cy="58" rx="5" ry="3.5" fill="rgba(180,80,20,0.25)"/>
      <ellipse cx="78" cy="58" rx="5" ry="3.5" fill="rgba(180,80,20,0.25)"/>
      <rect x="25" y="80" width="70" height="5" rx="2" fill="#8b6914"/>
      <path d="M20 82 Q60 70 100 82" fill="#c9a227" opacity="0.3"/>
    </svg>
  );
}

/* Gavel */
function Gavel({ slam }: { slam: boolean }) {
  return (
    <div className={slam ? "gavel-anim" : ""} style={{ display:"inline-block", fontSize: 42, transformOrigin:"80% 80%" }}>
      🔨
    </div>
  );
}

export default function QuizScreen() {
  const { islandId, missionId } = useParams<{ islandId: string; missionId: string }>();
  const [, navigate] = useLocation();
  const { addXP, completeMission, completedMissions, unlockIsland, isIslandUnlocked } = useGame();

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
  const [gavelSlam, setGavelSlam]       = useState(false);
  const scoreRef = useRef(0);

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

  // Gavel slam on courtroom brief load
  useEffect(() => {
    if (isCourtroom && phase === "brief") {
      setTimeout(() => setGavelSlam(true), 400);
      setTimeout(() => setGavelSlam(false), 1200);
    }
  }, [isCourtroom, phase]);

  // Auto-navigate when countdown hits 0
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
        {/* Screen flash overlay */}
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

          {/* Courtroom special header */}
          {isCourtroom && (
            <div className="flex flex-col items-center mb-4 gap-2">
              <JudgeChar />
              <Gavel slam={gavelSlam} />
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
    const ringCircumference = 2 * Math.PI * 18; // r=18
    return (
      <div className="game-bg w-full min-h-screen">
        <Starfield />
        <div className="relative z-10 page-enter flex flex-col items-center justify-center min-h-screen px-6 py-10 text-center gap-5">

          {/* Island unlocked banner */}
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

          {/* Rank emoji */}
          <div className="text-7xl celebrate">{rank.emoji}</div>
          <h2 className="font-black" style={{ fontFamily:"'Press Start 2P', monospace", fontSize:14, color: rank.color }}>{rank.title}</h2>

          {/* Score card */}
          <div className="game-card px-8 py-5 flex flex-col items-center gap-2 w-full max-w-xs">
            <p className="text-5xl font-black" style={{ color: rank.color }}>{score}/{questions.length}</p>
            <p className="text-xs text-purple-300 font-semibold">Questions Correct</p>
            <div className="flex items-center gap-2 rounded-full px-4 py-1.5 mt-1"
              style={{ background:"rgba(168,85,247,0.2)", border:"1px solid rgba(168,85,247,0.3)" }}>
              <Zap size={13} style={{ color:"#a855f7" }}/>
              <span className="text-sm font-black text-purple-300">+{score * XP_PER_CORRECT} XP</span>
            </div>
          </div>

          {/* Auto-navigate countdown */}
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

          {/* Buttons */}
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

      {/* Screen flash overlay */}
      {screenFlash && (
        <div className={`fixed inset-0 z-50 pointer-events-none ${screenFlash === "green" ? "bg-green-500 screen-flash-green" : "bg-red-500 screen-flash-red"}`}/>
      )}

      {/* XP + Coin popups */}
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

        {/* Courtroom judge */}
        {isCourtroom && (
          <div className="flex flex-col items-center pt-3 pb-1">
            <JudgeChar />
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
