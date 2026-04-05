import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Trophy } from "lucide-react";
import Starfield from "@/components/Starfield";
import { supabase, type Score } from "@/lib/supabase";

const MEDAL = ["🥇", "🥈", "🥉"];

export default function Leaderboard() {
  const [, navigate] = useLocation();
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("scores")
        .select("*")
        .order("score", { ascending: false })
        .limit(50);
      setScores(data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="game-bg w-full min-h-screen">
      <Starfield />
      <div className="relative z-10 flex flex-col max-w-lg mx-auto px-4 pb-10">
        <div className="flex items-center gap-3 pt-5 pb-4">
          <button
            onClick={() => navigate("/")}
            className="rounded-lg p-2 btn-game"
            style={{ background: "rgba(168,85,247,0.2)", border: "1px solid rgba(168,85,247,0.3)", color: "#c084fc" }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <p className="text-[9px] font-black text-purple-400 uppercase" style={{ fontFamily: "'Press Start 2P', monospace" }}>
              HALL OF FAME
            </p>
            <h1 className="text-lg font-black text-white">Leaderboard</h1>
          </div>
        </div>

        {/* Header card */}
        <div className="game-card rounded-2xl overflow-hidden mb-4">
          <div className="px-5 py-5 flex items-center gap-4"
            style={{ background: "linear-gradient(135deg,#b45309,#f59e0b)" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(255,255,255,0.2)" }}>
              <Trophy size={28} className="text-white" />
            </div>
            <div>
              <p className="font-black text-white" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 12 }}>
                TOP HEROES
              </p>
              <p className="text-sm text-yellow-100 mt-0.5">Best scores across all missions</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="text-purple-400 font-bold animate-pulse">Loading champions...</div>
          </div>
        ) : scores.length === 0 ? (
          <div className="game-card rounded-2xl px-6 py-10 text-center">
            <div className="text-5xl mb-3">🏆</div>
            <p className="text-white font-black" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 10 }}>
              NO SCORES YET
            </p>
            <p className="text-purple-300 text-sm mt-2">Be the first hero to complete a mission!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {scores.map((s, idx) => (
              <div key={s.id ?? idx}
                className="game-card rounded-xl px-4 py-3 flex items-center gap-4"
                style={idx < 3 ? { border: `1px solid ${idx === 0 ? "#f59e0b" : idx === 1 ? "#9ca3af" : "#cd7c2f"}` } : {}}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-lg flex-shrink-0"
                  style={{ background: idx < 3 ? "rgba(245,158,11,0.15)" : "rgba(168,85,247,0.1)" }}>
                  {idx < 3 ? MEDAL[idx] : <span className="text-sm text-purple-400">{idx + 1}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-white text-sm truncate">{s.username}</p>
                  <p className="text-xs text-purple-400 truncate">{s.mission_id.replace(/-/g, " ")}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-black text-lg" style={{ color: idx < 3 ? "#f59e0b" : "#a855f7" }}>
                    {s.score}
                  </p>
                  <p className="text-xs text-purple-500">pts</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
