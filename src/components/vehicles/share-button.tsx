"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareButton({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const onClick = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // User dismissed the share sheet — nothing to do.
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-tag border border-line bg-surface px-3 py-2 font-data text-xs font-medium text-ink-soft transition-colors hover:border-petrol"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-petrol" aria-hidden /> Link copied
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" aria-hidden /> Share
        </>
      )}
    </button>
  );
}
