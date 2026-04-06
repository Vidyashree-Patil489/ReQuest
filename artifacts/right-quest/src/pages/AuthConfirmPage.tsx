import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";

export default function AuthConfirmPage() {
  const [, navigate] = useLocation();
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) {
      setStatus("error");
      setMessage("No confirmation token found.");
      return;
    }

    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const accessToken  = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const type         = params.get("type");

    if (!accessToken || !refreshToken) {
      setStatus("error");
      setMessage("Invalid confirmation link.");
      return;
    }

    supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error }) => {
        if (error) {
          setStatus("error");
          setMessage(error.message);
        } else {
          setStatus("success");
          setTimeout(() => navigate("/"), 2000);
        }
      });
  }, [navigate]);

  return (
    <div
      className="game-bg w-full h-screen flex items-center justify-center"
      style={{ fontFamily: "'Press Start 2P', monospace" }}
    >
      <div
        className="rounded-2xl p-8 flex flex-col items-center gap-5 text-center max-w-sm"
        style={{ background: "rgba(20,10,40,0.95)", border: "1px solid rgba(168,85,247,0.35)", boxShadow: "0 0 40px rgba(168,85,247,0.2)" }}
      >
        {status === "verifying" && (
          <>
            <div className="text-4xl animate-spin">⭐</div>
            <p className="text-purple-300 text-[10px] leading-loose">Verifying your account…</p>
          </>
        )}
        {status === "success" && (
          <>
            <div className="text-4xl">🎉</div>
            <p className="text-green-300 text-[10px] leading-loose">Email confirmed!<br/>Entering RightQuest…</p>
          </>
        )}
        {status === "error" && (
          <>
            <div className="text-4xl">❌</div>
            <p className="text-red-300 text-[10px] leading-loose">{message || "Something went wrong."}</p>
            <button
              onClick={() => navigate("/")}
              className="mt-2 rounded-xl px-6 py-3 text-[9px] font-black text-white btn-game"
              style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}
            >
              Go Home
            </button>
          </>
        )}
      </div>
    </div>
  );
}
