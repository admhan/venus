"use client";

import { useState } from "react";

export function LienPartage({ lien, copier, copie }: { lien: string; copier: string; copie: string }) {
  const [fait, setFait] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-4 pr-2">
      <code className="min-w-0 flex-1 truncate text-sm text-zinc-700">{lien}</code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(lien);
          setFait(true);
          setTimeout(() => setFait(false), 2000);
        }}
        className="shrink-0 rounded-full bg-nuit px-4 py-2 text-xs font-semibold text-white"
      >
        {fait ? copie : copier}
      </button>
    </div>
  );
}
