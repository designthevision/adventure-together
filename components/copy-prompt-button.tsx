"use client";

import { useState } from "react";

export function CopyPromptButton() {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function copyPrompt() {
    try {
      const today = new Date().toLocaleDateString("en-CA");
      const response = await fetch(`/api/prompt?today=${today}`);
      if (!response.ok) throw new Error("Could not build prompt");
      const data = (await response.json()) as { prompt: string };
      await navigator.clipboard.writeText(data.prompt);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <button
      type="button"
      onClick={copyPrompt}
      className="min-h-12 w-full rounded-2xl border border-line bg-paper-2 px-4 text-base font-semibold text-ink"
    >
      {status === "copied"
        ? "Copied prompt"
        : status === "error"
          ? "Could not copy"
          : "Copy prompt"}
    </button>
  );
}
