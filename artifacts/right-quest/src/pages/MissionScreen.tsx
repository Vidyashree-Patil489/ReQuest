import { useLocation, useParams } from "wouter";
import { ArrowLeft, Lock, CheckCircle2, Search } from "lucide-react";
import Starfield from "@/components/Starfield";
import { islands } from "@/data/quizData";
import { useGame } from "@/context/GameContext";

function KidChar({ idx }: { idx: number }) {
  const pal = [
    { shirt: "#7c3aed", hair: "#1a0a0a", skin: "#FDDBB4" },
    { shirt: "#ec4899", hair: "#7a3a1a", skin: "#d49060" },
    { shirt: "#3b82f6", hair: "#1a0a0a", skin: "#FDDBB4" },
  ][idx % 3];
  return (
    <svg width="76" height="88" viewBox="0 0 80 92" fill="none">
      <ellipse cx="40" cy="88" rx="22" ry="5" fill="rgba(0,0,0,0.25)"/>
      <rect x="54" y="54" width="22" height="16" rx="3" fill={pal.shirt} opacity="0.8"/>
      <rect x="54" y="54" width="11" height="16" rx="2" fill="rgba(0,0,0,0.2)"/>
      <line x1="65" y1="54" x2="65" y2="70" stroke="white" strokeWidth="1" opacity="0.4"/>
      <ellipse cx="38" cy="68" rx="18" ry="16" fill={pal.shirt}/>
      <path d="M30 54 Q38 60 46 54" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <circle cx="38" cy="36" r="20" fill={pal.skin}/>
      <path d="M18 34 Q19 12 38 19 Q57 12 58 34 Q50 20 38 22 Q26 20 18 34Z" fill={pal.hair}/>
      <path d="M18 34 Q15 46 19 54" stroke={pal.hair} strokeWidth="7" strokeLinecap="round" fill="none"/>
      <circle cx="32" cy="36" r="4" fill="white"/><circle cx="44" cy="36" r="4" fill="white"/>
      <circle cx="33" cy="36.5" r="2.5" fill="#1a0a0a"/><circle cx="45" cy="36.5" r="2.5" fill="#1a0a0a"/>
      <circle cx="33.8" cy="35.5" r="1" fill="white"/><circle cx="45.8" cy="35.5" r="1" fill="white"/>
      <ellipse cx="22" cy="42" rx="5" ry="3" fill="rgba(236,72,153,0.3)"/>
      <ellipse cx="54" cy="42" rx="5" ry="3" fill="rgba(236,72,153,0.3)"/>
      <path d="M31 44 Q38 50 45 44" stroke="#c0392b" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M54 64 Q62 54 64 56" stroke={pal.skin} strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M22 62 Q14 56 14 66" stroke={pal.skin} strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M30 80 Q27 87 24 90" stroke="#1a0a0a" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M46 80 Q49 87 52 90" stroke="#1a0a0a" strokeWidth="5" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

const ACCENT = ["#a855f7","#ec4899","#f59e0b"];

export default function MissionScreen() {
  const { islandId } = useParams<{ islandId: string }>();
  const [, navigate] = useLocation();
  const { xp, xpToNext, level, completedMissions, isIslandUnlocked } = useGame();

  const island = islands.find((i) => i.id === islandId);
  if (!island) return (
    <div className="game-bg w-full h-screen flex items-center justify-center">
      <p className="text-purple-300 font-bold">Island not found</p>
    </div>
  );

  const xpPct = Math.min((xp / xpToNext) * 100, 100);
  const doneCount = island.missions.filter((m) => completedMissions.has(`${islandId}-${m.id}`)).length;
  const total = island.missions.length;

  return (
    <div className="game-bg w-full min-h-screen">
      <Starfield />
      <div className="relative z-10 page-enter">

        {/* HUD header */}
        <div className="hud-panel px-4 py-2.5 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="rounded-lg p-2 btn-game"
            style={{ background: "rgba(168,85,247,0.2)", border: "1px solid rgba(168,85,247,0.35)", color: "#c084fc" }}>
            <ArrowLeft size={18}/>
          </button>
          <div className="flex-1">
            <p className="text-[9px] font-black text-purple-400 uppercase tracking-widest" style={{ fontFamily: "'Press Start 2P', monospace" }}>
              {island.emoji} {island.name}
            </p>
            <div className="mt-1 h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(168,85,247,0.2)" }}>
              <div className="h-full rounded-full xp-bar-fill" style={{ width: `${xpPct}%` }}/>
            </div>
          </div>
          <div className="rounded-lg px-2.5 py-1.5 text-[9px] font-black"
            style={{ background: "rgba(168,85,247,0.2)", border: "1px solid rgba(168,85,247,0.35)", color: "#c084fc", fontFamily: "'Press Start 2P', monospace" }}>
            LV{level}
          </div>
        </div>

        {/* Title + search */}
        <div className="px-4 pt-4 pb-2 max-w-lg mx-auto">
          <h2 className="text-base font-black mb-4" style={{ fontFamily: "'Press Start 2P', monospace", color: "#e2d9f3", fontSize: 13 }}>
            Pick a Mission
          </h2>
          <div className="flex items-center gap-2 rounded-xl px-4 py-2.5 mb-3"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(168,85,247,0.2)" }}>
            <Search size={14} style={{ color: "#7c6b9e" }}/>
            <span className="text-sm" style={{ color: "#5a4f7a" }}>Search missions…</span>
          </div>
          <div className="flex items-center gap-2 mb-4">
            {["All","Beginner","Advanced"].map((l,i) => (
              <div key={l} className="rounded-full px-3 py-1 text-[10px] font-bold"
                style={i===0 ? { background:"#a855f7", color:"white" } : { background:"rgba(255,255,255,0.06)", color:"#7c6b9e", border:"1px solid rgba(255,255,255,0.1)" }}>
                {l}
              </div>
            ))}
            <div className="ml-auto text-[10px] font-bold text-purple-400">{doneCount}/{total} done</div>
          </div>
        </div>

        {/* Mission cards */}
        <div className="px-4 pb-12 space-y-4 max-w-lg mx-auto">
          {island.missions.map((mission, idx) => {
            const key = `${islandId}-${mission.id}`;
            const done = completedMissions.has(key);
            const locked = !isIslandUnlocked(islandId);
            const accent = done ? "#22c55e" : locked ? "#4b5563" : ACCENT[idx % ACCENT.length];

            return (
              <div key={mission.id} className="mission-card relative overflow-visible">
                <div className="flex items-stretch overflow-hidden rounded-2xl">
                  {/* Left strip */}
                  <div className="flex flex-col items-center justify-center gap-1 px-3 py-4 min-w-[64px]"
                    style={{ background: done ? "linear-gradient(160deg,#16a34a,#22c55e)" : locked ? "#1f2937" : `linear-gradient(160deg, ${accent}cc, ${accent}66)` }}>
                    <div className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center text-xl"
                      style={{ background:"rgba(255,255,255,0.2)" }}>
                      {done ? (
                        <span>✅</span>
                      ) : locked ? (
                        <span>⛓️</span>
                      ) : (
                        <img
                          src={`/images/missions/${islandId}-${mission.id}.jpg`}
                          alt={mission.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          onError={(e) => {
                            const el = e.currentTarget as HTMLImageElement;
                            el.style.display = "none";
                            const fallback = el.nextSibling as HTMLElement | null;
                            if (fallback) fallback.style.display = "flex";
                          }}
                        />
                      )}
                      {!done && !locked && (
                        <span style={{ display: "none" }}>
                          {["📖","🌍","💡","⚖️","🛡️"][idx]}
                        </span>
                      )}
                    </div>
                    <p className="text-[9px] font-black text-white text-center">M{mission.id}</p>
                    <p className="text-[8px] font-bold text-center" style={{ color:"rgba(255,255,255,0.7)" }}>
                      {done ? "Done!" : `${mission.questions.length} Qs`}
                    </p>
                  </div>

                  {/* Center */}
                  <div className="flex-1 px-4 py-3.5">
                    <h3 className="text-sm font-black leading-tight mb-1" style={{ color: locked ? "#6b7280" : "#1e1b4b" }}>
                      Mission {mission.id}: {mission.title}
                    </h3>
                    <p className="text-xs leading-relaxed mb-3" style={{ color:"#6b7280" }}>{mission.description}</p>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex gap-0.5">
                        {Array.from({length:5},(_,i)=>(
                          <span key={i} className="text-xs" style={{ color: done && i < [3,4,5][idx%3] ? "#f59e0b" : "#d1d5db" }}>★</span>
                        ))}
                      </div>
                      <button
                        onClick={() => !locked && navigate(`/island/${islandId}/mission/${mission.id}`)}
                        disabled={locked}
                        className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black btn-game"
                        style={{
                          background: locked ? "#e5e7eb" : done ? "linear-gradient(135deg,#16a34a,#22c55e)" : `linear-gradient(135deg, ${accent}, ${accent}aa)`,
                          color: locked ? "#9ca3af" : "white",
                          boxShadow: locked ? "none" : `0 4px 14px ${accent}55`,
                          cursor: locked ? "not-allowed" : "pointer",
                        }}
                      >
                        {locked ? <><Lock size={11}/>Unlock</> : done ? "↩ Retry" : "Start →"}
                      </button>
                    </div>
                  </div>

                  {/* Right: character */}
                  <div className="flex-shrink-0 flex items-end pr-1 pb-1" style={{ opacity: locked ? 0.25 : 1 }}>
                    <KidChar idx={idx}/>
                  </div>
                </div>
                {done && (
                  <div className="absolute -top-2 -right-2 z-10">
                    <CheckCircle2 size={22} style={{ color:"#22c55e", fill:"white" }}/>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
