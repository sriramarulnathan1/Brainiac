"use client";

import { useState } from "react";
import GuestProfileDialog from "@/components/guest-profile-dialog";

export default function CardDemo() {
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [displayName, setDisplayName] = useState(() => {
    try {
      return localStorage.getItem("technova.guestName")?.trim() || "Guest";
    } catch {
      return "Guest";
    }
  });

  function handleSaveName(name: string) {
    const nextName = name.trim() || "Guest";
    setDisplayName(nextName);
    try {
      localStorage.setItem("technova.guestName", nextName);
    } catch {
      // The guest profile still works for this session when storage is unavailable.
    }
    setProfileEditorOpen(false);
  }

  return (
    <div className="group w-full">
      <div className="rounded-xl border border-cyan-300/40 bg-black/70 p-3 text-white shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-sm font-semibold" title={displayName}>{displayName}</span>
          <button type="button" onClick={() => setProfileEditorOpen(true)} className="shrink-0 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold transition hover:border-cyan-300 hover:text-cyan-200">
            Edit name
          </button>
        </div>
      </div>
      {profileEditorOpen && <GuestProfileDialog initialName={displayName} onSave={handleSaveName} onClose={() => setProfileEditorOpen(false)} />}
    </div>
  );
}
