"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { User } from "@supabase/supabase-js";
import { cn } from "@/lib/utils";
import LoginDialog from "@/components/login-dialog";
import { supabase } from "@/lib/supabase";

const tools = [
  { label: "L", className: "circle-1 h-7 w-7 text-[9px]" },
  { label: "O", className: "circle-2 h-9 w-9 text-[11px]" },
  { label: "G", className: "circle-3 h-10 w-10 text-lg" },
  { label: "I", className: "circle-4 h-9 w-9 text-base" },
  { label: "N", className: "circle-5 h-7 w-7 text-[9px]" },
];

export default function CardDemo() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) setLoginOpen(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");
    const { error } = await supabase.auth.signOut();
    if (error) setLogoutError(error.message);
    setLoggingOut(false);
  }

  const displayName = user
    ? String(user.user_metadata.full_name ?? user.email?.split("@")[0] ?? "Account")
    : "";

  return (
    <div className="group w-full">
      {user ? (
        <div className="rounded-xl border border-cyan-300/40 bg-black/70 p-3 text-white shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-sm font-semibold" title={displayName}>{displayName}</span>
            <button type="button" onClick={handleLogout} disabled={loggingOut} className="shrink-0 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold transition hover:border-cyan-300 hover:text-cyan-200 disabled:opacity-60">
              {loggingOut ? "Signing out..." : "Logout"}
            </button>
          </div>
          {logoutError && <p role="alert" className="mt-2 text-xs text-rose-300">{logoutError}</p>}
        </div>
      ) : (
        <button type="button" onClick={() => setLoginOpen(true)} aria-label="Open sign in or sign up" className="relative flex h-16 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-cyan-300/20 bg-black/45 backdrop-blur-md transition hover:border-cyan-300/45 hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
          <div className="flex items-center gap-1.5">
            {tools.map((tool, index) => (
              <motion.div
                key={tool.className}
                animate={{ y: [0, -4, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 1.6, delay: index * 0.12, repeat: Infinity, repeatDelay: 1 }}
                className={cn("flex shrink-0 items-center justify-center rounded-full border border-cyan-200/20 bg-slate-950/75 font-semibold text-cyan-50 shadow-[inset_0_0_12px_rgba(56,189,248,0.22)]", tool.className)}
              >
                {tool.label}
              </motion.div>
            ))}
          </div>
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, 74, 0] }}
            transition={{ duration: 3, ease: "easeInOut", repeat: Infinity }}
            className="absolute left-1/2 top-0 h-12 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-400 to-transparent shadow-[0_0_14px_2px_rgba(34,211,238,0.7)]"
          />
        </button>
      )}
      {loginOpen && <LoginDialog onClose={() => setLoginOpen(false)} />}
    </div>
  );
}
