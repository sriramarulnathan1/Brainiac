"use client";

import { useEffect, useState, type FormEvent } from "react";
import { GlareCard } from "@/components/ui/glare-card";
import { supabase } from "@/lib/supabase";

export default function LoginDialog({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      if (mode === "sign-up") {
        const name = String(formData.get("name") ?? "").trim();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
        setMessage(data.session
          ? "Your account is ready. You are signed in."
          : "Account created. Check your email to confirm your account before signing in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage("You are signed in successfully.");
      }
      setMessageType("success");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed. Please try again.");
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="relative my-auto w-full max-w-sm">
        <button type="button" onClick={onClose} aria-label="Close login" className="absolute -right-3 -top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-xl text-white hover:bg-zinc-800">×</button>
        <GlareCard>
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white">{mode === "sign-in" ? "Welcome back" : "Create your account"}</h2>
            <p className="mt-1 text-sm text-slate-400">{mode === "sign-in" ? "Sign in to continue to MicroQuiz." : "Sign up to start learning with MicroQuiz."}</p>

            <div className="mt-6 grid grid-cols-2 rounded-xl bg-white/5 p-1" role="tablist" aria-label="Authentication type">
              <button type="button" role="tab" aria-selected={mode === "sign-in"} onClick={() => { setMode("sign-in"); setMessage(""); }} className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${mode === "sign-in" ? "bg-white text-slate-950" : "text-slate-300 hover:text-white"}`}>Sign in</button>
              <button type="button" role="tab" aria-selected={mode === "sign-up"} onClick={() => { setMode("sign-up"); setMessage(""); }} className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${mode === "sign-up" ? "bg-white text-slate-950" : "text-slate-300 hover:text-white"}`}>Sign up</button>
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              {mode === "sign-up" && (
                <label className="block text-sm font-medium text-slate-200">
                  Name
                  <input name="name" autoComplete="name" required className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" placeholder="Your name" />
                </label>
              )}
              <label className="block text-sm font-medium text-slate-200">
                Email
                <input name="email" type="email" autoComplete="email" required className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" placeholder="you@example.com" />
              </label>
              <label className="block text-sm font-medium text-slate-200">
                Password
                <input name="password" type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} minLength={8} required className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" placeholder="At least 8 characters" />
              </label>
              <button type="submit" disabled={submitting} className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60">
                {submitting ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}
              </button>
              {message && <p role={messageType === "error" ? "alert" : "status"} className={`text-sm leading-relaxed ${messageType === "error" ? "text-rose-300" : "text-emerald-300"}`}>{message}</p>}
            </form>
          </div>
        </GlareCard>
      </div>
    </div>
  );
}
