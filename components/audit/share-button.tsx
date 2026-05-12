"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveBaseUrl } from "@/lib/utils";

interface ShareControlsProps {
  reportId: string;
  monthlySavings: number;
}

export function ShareControls({ reportId, monthlySavings }: ShareControlsProps) {
  const [justCopied, setJustCopied] = useState(false);

  const shareUrl = `${resolveBaseUrl()}/results/${reportId}`;
  const tweetBody = `Just ran an AI spend audit and found $${monthlySavings}/month in potential savings 🤯\n\nFree tool by @credexai — takes 2 minutes:\n${shareUrl}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback for older browsers
      const el = document.createElement("textarea");
      el.value = shareUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 2200);
  };

  const openTweetDialog = () => {
    const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetBody)}`;
    window.open(tweetUrl, "_blank", "noopener,noreferrer,width=550,height=420");
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={copyLink}
        aria-label={justCopied ? "Link copied!" : "Copy shareable link"}
        className="gap-2"
      >
        {justCopied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            Copy link
          </>
        )}
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={openTweetDialog}
        aria-label="Share on X (Twitter)"
        className="gap-2"
      >
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        Share on X
      </Button>
    </div>
  );
}
