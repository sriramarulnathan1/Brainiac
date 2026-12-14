"use client";

import { useEffect, type FormEvent } from "react";
import { GlareCard } from "@/components/ui/glare-card";

type GuestProfileDialogProps = {
  initialName: string;
  onClose: () => void;
  onSave: (name: string) => void;
};

export default function GuestProfileDialog({ initialName, onClose, onSave }: GuestProfileDialogProps) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSave(String(formData.get("name") ?? ""));
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="relative my-auto w-full max-w-sm">
        <button type="button" onClick={onClose} aria-label="Close profile editor" className="absolute -right-3 -top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-xl text-white hover:bg-zinc-800">×</button>
        <GlareCard>
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white">Personalize your profile</h2>
            <p className="mt-1 text-sm text-slate-400">You can use the app as a guest. Your name is saved in this browser.</p>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <label className="block text-sm font-medium text-slate-200">
                Display name
                <input name="name" autoComplete="nickname" defaultValue={initialName === "Guest" ? "" : initialName} maxLength={60} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" placeholder="Guest" />
              </label>
              <button type="submit" className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110">
                Save name
              </button>
            </form>
          </div>
        </GlareCard>
      </div>
    </div>
  );
}
