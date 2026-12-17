"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface EmailCopyButtonProps {
  email: string;
}

export function EmailCopyButton({ email }: EmailCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const input = document.createElement("input");
      input.value = email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 active:scale-[0.99] transition"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-600" />
          복사되었습니다
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" />
          이메일 복사
        </>
      )}
    </button>
  );
}
