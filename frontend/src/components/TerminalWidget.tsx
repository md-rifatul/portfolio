"use client";

import { useState } from "react";
import { Terminal as TerminalIcon, Copy, Check } from "lucide-react";

interface TerminalWidgetProps {
  username?: string;
  name?: string;
  title?: string;
}

export default function TerminalWidget({ username, name, title }: TerminalWidgetProps) {
  const [copied, setCopied] = useState(false);
  const details = Object.fromEntries(Object.entries({ name, role: title }).filter(([, value]) => value?.trim()));
  if (!Object.keys(details).length) return null;
  const content = JSON.stringify(details, null, 2);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { setCopied(false); }
  };
  return <div className="overflow-hidden rounded-2xl border border-stone-200 bg-[#252e29] text-stone-100">
    <div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><span className="inline-flex items-center gap-2 font-mono text-xs"><TerminalIcon size={15} />{username?.trim() ? `~/${username}` : "profile.json"}</span><button type="button" aria-label="Copy profile JSON" onClick={() => void copy()} className="rounded-md p-2 hover:bg-white/10">{copied ? <Check size={15} /> : <Copy size={15} />}</button></div>
    <pre className="overflow-x-auto p-6 text-sm leading-7">{content}</pre>
    {copied && <span className="sr-only" role="status">Profile copied</span>}
  </div>;
}
