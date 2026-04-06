import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Starfield from "@/components/Starfield";

type Mode = "login" | "signup";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccessMsg(""); setLoading(true);
    try {
      if (mode === "signup") {
        if (!username.trim()) { setError("Username is required"); setLoading(false); return; }
        const confirmUrl = `${window.location.origin}${import.meta.env.BASE_URL}auth/confirm`;
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: confirmUrl },
        });
        if (signUpErr) throw signUpErr;
        if (data.user) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            username: username.trim(),
            avatar_url: null,
          });
        }
        setSuccessMsg("Account created! Check your email to confirm, then log in.");
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="game-bg w-full min-h-screen flex items-center justify-center px-4">
      <Starfield />
      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🌍</div>
          <h1 className="font-black text-white mb-1" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 16 }}>
            RIGHTQUEST
          </h1>
          <p className="text-purple-300 text-sm">Learn your rights. Save the world.</p>
        </div>

        {/* Card */}
        <div className="game-card rounded-2xl overflow-hidden">
          {/* Tab switcher */}
          <div className="flex" style={{ borderBottom: "1px solid rgba(168,85,247,0.2)" }}>
            {(["login", "signup"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(""); setSuccessMsg(""); }}
                className="flex-1 py-3.5 text-xs font-black uppercase transition-colors"
                style={{
                  fontFamily: "'Press Start 2P', monospace", fontSize: 9,
                  background: mode === m ? "linear-gradient(135deg,#4c1d95,#7c3aed)" : "transparent",
                  color: mode === m ? "white" : "rgba(168,85,247,0.6)",
                }}
              >
                {m === "login" ? "LOG IN" : "SIGN UP"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-6 flex flex-col gap-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-bold text-purple-300 mb-1.5">Username</label>
                <input
                  type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                  placeholder="HeroKid123"
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none font-semibold"
                  style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.25)", color: "#e2d9f3" }}
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-purple-300 mb-1.5">Email</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full rounded-xl px-4 py-3 text-sm outline-none font-semibold"
                style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.25)", color: "#e2d9f3" }}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-purple-300 mb-1.5">Password</label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl px-4 py-3 text-sm outline-none font-semibold"
                style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.25)", color: "#e2d9f3" }}
                required
                minLength={6}
              />
            </div>

            {error && (
              <div className="rounded-xl px-4 py-3 text-xs font-bold text-red-300"
                style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)" }}>
                {error}
              </div>
            )}
            {successMsg && (
              <div className="rounded-xl px-4 py-3 text-xs font-bold text-green-300"
                style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)" }}>
                {successMsg}
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full rounded-xl py-4 font-black text-white btn-game mt-1"
              style={{
                background: loading ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7c3aed,#ec4899)",
                boxShadow: loading ? "none" : "0 6px 20px rgba(124,58,237,0.5)",
                fontFamily: "'Press Start 2P', monospace", fontSize: 10,
              }}
            >
              {loading ? "..." : mode === "login" ? "▶ PLAY NOW" : "CREATE HERO"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
