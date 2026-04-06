import { useState } from "react";
import { useLocation } from "wouter";
import Starfield from "@/components/Starfield";
import OwlChatbot from "@/components/OwlChatbot";
import { useGame } from "@/context/GameContext";
import { useAuth } from "@/context/AuthContext";
import { islands } from "@/data/quizData";

const MAP_ISLANDS = [
  { id: "education", color: "#a855f7", glow: "#7c3aed", cx: 50, cy: 22 },
  { id: "health",    color: "#ec4899", glow: "#db2777", cx: 82, cy: 40 },
  { id: "safety",    color: "#f59e0b", glow: "#d97706", cx: 70, cy: 72 },
  { id: "identity",  color: "#3b82f6", glow: "#2563eb", cx: 30, cy: 72 },
  { id: "courtroom", color: "#10b981", glow: "#059669", cx: 18, cy: 40 },
];
const CONNECTIONS: [number, number][] = [[0,1],[1,2],[2,3],[3,4],[4,0]];

function HeroChar() {
  return (
    <svg width="110" height="136" viewBox="0 0 130 160" fill="none">
      <ellipse cx="65" cy="155" rx="38" ry="7" fill="rgba(168,85,247,0.25)" />
      <rect x="18" y="118" width="50" height="10" rx="3" fill="#ef4444" />
      <rect x="14" y="108" width="56" height="12" rx="3" fill="#f59e0b" />
      <rect x="18" y="98"  width="52" height="12" rx="3" fill="#3b82f6" />
      <ellipse cx="65" cy="115" rx="26" ry="22" fill="#ec4899" />
      <path d="M50 100 Q65 110 80 100" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <circle cx="65" cy="70" r="28" fill="#FDDBB4" />
      <path d="M37 65 Q38 35 65 42 Q92 35 93 65 Q85 45 65 48 Q45 45 37 65Z" fill="#1a0a0a"/>
      <path d="M36 65 Q32 78 37 88" stroke="#1a0a0a" strokeWidth="8" strokeLinecap="round" fill="none"/>
      <path d="M94 65 Q98 78 93 88" stroke="#1a0a0a" strokeWidth="8" strokeLinecap="round" fill="none"/>
      <circle cx="40" cy="46" r="8" fill="#1a0a0a"/><circle cx="40" cy="46" r="4.5" fill="#4a2a2a"/>
      <circle cx="90" cy="46" r="8" fill="#1a0a0a"/><circle cx="90" cy="46" r="4.5" fill="#4a2a2a"/>
      <circle cx="56" cy="68" r="5" fill="white"/><circle cx="74" cy="68" r="5" fill="white"/>
      <circle cx="57.5" cy="68.5" r="3" fill="#1a0a0a"/><circle cx="75.5" cy="68.5" r="3" fill="#1a0a0a"/>
      <circle cx="58.5" cy="67.2" r="1.2" fill="white"/><circle cx="76.5" cy="67.2" r="1.2" fill="white"/>
      <ellipse cx="47" cy="76" rx="6" ry="4" fill="rgba(236,72,153,0.4)"/>
      <ellipse cx="83" cy="76" rx="6" ry="4" fill="rgba(236,72,153,0.4)"/>
      <ellipse cx="65" cy="75" rx="3" ry="2" fill="#e8a080"/>
      <path d="M56 82 Q65 90 74 82" stroke="#c0392b" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <rect x="72" y="102" width="36" height="28" rx="4" fill="#7c3aed"/>
      <rect x="72" y="102" width="18" height="28" rx="3" fill="#5b21b6"/>
      <line x1="90" y1="102" x2="90" y2="130" stroke="white" strokeWidth="1.5" opacity="0.5"/>
      <path d="M39 105 Q26 95 30 112" stroke="#FDDBB4" strokeWidth="7" strokeLinecap="round" fill="none"/>
      <path d="M91 105 Q100 93 102 108" stroke="#FDDBB4" strokeWidth="7" strokeLinecap="round" fill="none"/>
      <path d="M52 134 Q48 148 44 155" stroke="#1a0a0a" strokeWidth="7" strokeLinecap="round" fill="none"/>
      <path d="M78 134 Q82 148 86 155" stroke="#1a0a0a" strokeWidth="7" strokeLinecap="round" fill="none"/>
      <ellipse cx="44" cy="155" rx="10" ry="5" fill="#1a0a0a"/>
      <ellipse cx="86" cy="155" rx="10" ry="5" fill="#1a0a0a"/>
    </svg>
  );
}

function Arrowhead({ fx, fy, tx, ty, color }: { fx:number; fy:number; tx:number; ty:number; color:string }) {
  const a = Math.atan2(ty - fy, tx - fx), L = 2.6, sp = 0.42;
  return <polygon points={`${tx},${ty} ${tx-L*Math.cos(a-sp)},${ty-L*Math.sin(a-sp)} ${tx-L*Math.cos(a+sp)},${ty-L*Math.sin(a+sp)}`} fill={color} opacity={0.9}/>;
}

export default function IslandMap() {
  const [, navigate] = useLocation();
  const [chatOpen, setChatOpen] = useState(false);
  const { level, xp, xpToNext, trophies, isIslandUnlocked, completedMissions } = useGame();
  const { profile, signOut } = useAuth();
  const xpPct = Math.min((xp / xpToNext) * 100, 100);

  const totalDone = completedMissions.size;
  const totalMissions = islands.reduce((acc, i) => acc + i.missions.length, 0);

  return (
    <div className="game-bg w-full h-screen overflow-hidden relative">
      <Starfield />
      <div className="relative z-10 w-full h-full page-enter flex flex-col">

        {/* ── GAME HUD ── */}
        <div className="hud-panel px-4 py-2 flex items-center gap-3 flex-shrink-0">
          {/* Level badge */}
          <div
            className="flex items-center justify-center rounded-lg px-2 py-1 font-black text-[10px]"
            style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "white", fontFamily: "'Press Start 2P', monospace", minWidth: 52 }}
          >
            LV {level}
          </div>
          {/* HP/XP bar section */}
          <div className="flex-1 flex flex-col gap-0.5">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-black text-purple-300" style={{ fontFamily: "'Press Start 2P', monospace" }}>XP</span>
              <span className="text-[9px] font-bold text-purple-300">{xp}/{xpToNext}</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(168,85,247,0.3)" }}>
              <div className="h-full rounded-full xp-bar-fill" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
          {/* Coins / missions */}
          <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.35)" }}>
            <span className="text-sm">🏆</span>
            <span className="text-xs font-black text-yellow-300">{trophies}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)" }}>
            <span className="text-sm">✅</span>
            <span className="text-xs font-black text-green-300">{totalDone}/{totalMissions}</span>
          </div>
          <button
            onClick={() => navigate("/leaderboard")}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 btn-game"
            style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.4)" }}
            title="Leaderboard"
          >
            <span className="text-sm">🏅</span>
          </button>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 btn-game"
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}
            title={`Sign out${profile?.username ? ` (${profile.username})` : ""}`}
          >
            <span className="text-xs font-black text-red-400">↩</span>
          </button>
        </div>

        {/* ── Title ── */}
        <div className="flex flex-col items-center pt-2 pb-1 pointer-events-none flex-shrink-0">
          <h1
            className="title-glow text-xl sm:text-2xl text-purple-300"
            style={{ fontFamily: "'Press Start 2P', monospace", letterSpacing: "0.05em" }}
          >
            RightQuest
          </h1>
          <p className="mt-1 text-[10px] text-purple-400 font-bold tracking-widest">CHILDREN'S RIGHTS ADVENTURE</p>
        </div>

        {/* ── Map SVG + nodes ── */}
        <div className="flex-1 relative">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ pointerEvents: "none" }}>
            <defs>
              <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b"/>
                <stop offset="100%" stopColor="#a855f7"/>
              </linearGradient>
            </defs>
            {CONNECTIONS.map(([ai, bi]) => {
              const a = MAP_ISLANDS[ai], b = MAP_ISLANDS[bi];
              const mx = (a.cx+b.cx)/2 + (50-(a.cx+b.cx)/2)*0.1;
              const my = (a.cy+b.cy)/2 + (46-(a.cy+b.cy)/2)*0.1;
              const ang = Math.atan2(b.cy-a.cy, b.cx-a.cx);
              const tx = b.cx - 8*Math.cos(ang), ty = b.cy - 8*Math.sin(ang);
              const unlocked = isIslandUnlocked(a.id);
              return (
                <g key={`${ai}-${bi}`}>
                  <path d={`M ${a.cx} ${a.cy} Q ${mx} ${my} ${b.cx} ${b.cy}`}
                    fill="none" stroke={unlocked ? "url(#pathGrad)" : "rgba(255,255,255,0.1)"}
                    strokeWidth="0.8" strokeLinecap="round" strokeDasharray="2.5 2"
                    className={unlocked ? "animated-path" : ""} />
                  <Arrowhead fx={a.cx} fy={a.cy} tx={tx} ty={ty} color={unlocked ? "#f59e0b" : "rgba(255,255,255,0.15)"}/>
                </g>
              );
            })}
          </svg>

          {MAP_ISLANDS.map((mi) => {
            const data = islands.find((i) => i.id === mi.id)!;
            const unlocked = isIslandUnlocked(mi.id);
            const done = data.missions.filter((m) => completedMissions.has(`${mi.id}-${m.id}`)).length;
            const total = data.missions.length;
            return (
              <div
                key={mi.id}
                className={`absolute flex flex-col items-center select-none ${unlocked ? "cursor-pointer" : "cursor-not-allowed"}`}
                style={{ left: `${mi.cx}%`, top: `${mi.cy}%`, transform: "translate(-50%,-50%)" }}
                onClick={() => unlocked && navigate(`/island/${mi.id}`)}
              >
                <div
                  className={`flex items-center justify-center rounded-full overflow-hidden ${unlocked ? "island-unlocked island-glow" : ""}`}
                  style={{
                    width: 92, height: 92,
                    background: unlocked
                      ? `radial-gradient(circle, ${mi.color}33 0%, rgba(10,7,20,0.9) 100%)`
                      : "rgba(255,255,255,0.05)",
                    border: unlocked ? `2.5px solid ${mi.color}` : "2px solid rgba(255,255,255,0.08)",
                    filter: unlocked ? "none" : "grayscale(1) opacity(0.4)",
                    position: "relative",
                  }}
                >
                  <img
                    src={`/images/islands/${mi.id}.jpg`}
                    alt={data.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 rounded-full flex items-center justify-center">
                      <span className="text-2xl">⛓️</span>
                    </div>
                  )}
                  {unlocked && total > 0 && (
                    <div
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black"
                      style={{ background: done === total ? "#22c55e" : mi.color, color: "white", border: "2px solid #0a0714" }}
                    >
                      {done}/{total}
                    </div>
                  )}
                </div>
                <p className="mt-1.5 text-center text-[9px] font-black tracking-wide max-w-20"
                  style={{ color: unlocked ? mi.color : "rgba(255,255,255,0.25)", fontFamily: unlocked ? "inherit" : "inherit" }}>
                  {data.name}
                </p>
                {unlocked && (
                  <div className="mt-0.5 rounded px-2 py-0.5 text-[8px] font-black"
                    style={{ background: mi.color + "33", color: mi.color, border: `1px solid ${mi.color}55` }}>
                    ENTER
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Character + Owl ── */}
        <div className="absolute bottom-0 left-0 pointer-events-none">
          <HeroChar />
        </div>
        <button
          onClick={() => setChatOpen((v) => !v)}
          className="owl-float absolute top-16 right-4 flex items-center justify-center rounded-full btn-game"
          style={{
            width: 60, height: 60,
            background: "radial-gradient(circle, #f59e0b, #d97706)",
            border: "3px solid rgba(255,255,255,0.2)",
            boxShadow: "0 0 24px rgba(245,158,11,0.5), 0 8px 16px rgba(0,0,0,0.4)",
            fontSize: 28, zIndex: 20,
          }}
        >🦉</button>
      </div>
      {chatOpen && <OwlChatbot onClose={() => setChatOpen(false)} />}
    </div>
  );
}
