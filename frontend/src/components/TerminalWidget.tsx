"use client";

import { useEffect, useState } from "react";
import { Terminal as TerminalIcon, Copy, Check, RotateCw } from "lucide-react";

interface TerminalWidgetProps {
  username?: string;
  name?: string;
  title?: string;
}

export default function TerminalWidget({
  username = "mdrifatulislam",
  name = "Md. Rifatul Islam",
  title = "Software Engineer | .NET & Full-Stack Developer",
}: TerminalWidgetProps) {
  // Animation Steps:
  // 0: Initial prompt
  // 1: Typing "whoami"
  // 2: Show "whoami" result
  // 3: Typing "cat developer.json"
  // 4: Show JSON payload
  // 5: Final ready prompt
  const [step, setStep] = useState(0);
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");
  const [copied, setCopied] = useState(false);
  const [key, setKey] = useState(0); // for replay

  const cmd1 = "whoami";
  const cmd2 = "cat developer.json";

  useEffect(() => {
    let isCancelled = false;

    // Reset
    setText1("");
    setText2("");
    setStep(0);

    const runAnimation = async () => {
      // Small initial delay
      await new Promise((r) => setTimeout(r, 400));
      if (isCancelled) return;

      // Step 1: Type cmd1
      setStep(1);
      for (let i = 1; i <= cmd1.length; i++) {
        if (isCancelled) return;
        setText1(cmd1.slice(0, i));
        await new Promise((r) => setTimeout(r, 65));
      }

      await new Promise((r) => setTimeout(r, 250));
      if (isCancelled) return;

      // Step 2: Show output 1
      setStep(2);
      await new Promise((r) => setTimeout(r, 350));
      if (isCancelled) return;

      // Step 3: Type cmd2
      setStep(3);
      for (let i = 1; i <= cmd2.length; i++) {
        if (isCancelled) return;
        setText2(cmd2.slice(0, i));
        await new Promise((r) => setTimeout(r, 55));
      }

      await new Promise((r) => setTimeout(r, 250));
      if (isCancelled) return;

      // Step 4: Show JSON output
      setStep(4);
      await new Promise((r) => setTimeout(r, 300));
      if (isCancelled) return;

      // Step 5: Ready
      setStep(5);
    };

    runAnimation();

    return () => {
      isCancelled = true;
    };
  }, [key]);

  const handleCopyJson = () => {
    const jsonContent = JSON.stringify(
      {
        role: title,
        architecture: "Clean Architecture · DDD",
        backend: "ASP.NET Core · EF Core · C#",
        frontend: "Next.js · TypeScript · Tailwind",
        database: "PostgreSQL · SQL Server",
        status: "open_to_work",
      },
      null,
      2
    );
    navigator.clipboard.writeText(jsonContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReplay = () => {
    setKey((prev) => prev + 1);
  };

  return (
    <div className="relative group">
      {/* Subtle glowing background ambient backdrop */}
      <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-emerald-500/20 via-teal-500/10 to-cyan-500/20 blur-xl opacity-60 group-hover:opacity-85 transition-opacity duration-500 -z-10" />

      <div className="terminal-window overflow-hidden rounded-3xl border border-slate-800/90 bg-[#060a12]/95 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:border-slate-700/90 hover:shadow-emerald-500/5">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-[#0a101d]/90">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 hover:bg-rose-400 transition-colors inline-block cursor-pointer" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 hover:bg-amber-400 transition-colors inline-block cursor-pointer" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 hover:bg-emerald-400 transition-colors inline-block cursor-pointer" />
          </div>

          <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1.5 select-none">
            <TerminalIcon className="h-3 w-3 text-emerald-400 animate-pulse" />
            <span>~/{username} &mdash; bash</span>
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={handleCopyJson}
              title="Copy JSON snippet"
              className="p-1 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-slate-800/60 transition cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={handleReplay}
              title="Re-run terminal animation"
              className="p-1 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-slate-800/60 transition cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Terminal Body */}
        <div className="p-5 sm:p-6 font-mono text-xs sm:text-sm leading-relaxed text-slate-300 space-y-3 min-h-[340px]">
          {/* Command 1: whoami */}
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-emerald-400 font-bold">➜</span>
              <span className="text-slate-500">~</span>
              <span className="text-slate-100">{text1}</span>
              {step === 1 && <span className="inline-block w-2.5 h-4.5 bg-emerald-400 animate-cursor-fast shadow-sm shadow-emerald-400/50" />}
            </div>
            {step >= 2 && (
              <div className="text-white font-semibold pt-1 text-sm tracking-wide animate-in fade-in slide-in-from-top-1 duration-200">
                {name}
              </div>
            )}
          </div>

          {/* Command 2: cat developer.json */}
          {step >= 3 && (
            <div className="pt-1">
              <div className="flex items-center gap-1.5">
                <span className="text-emerald-400 font-bold">➜</span>
                <span className="text-slate-500">~</span>
                <span className="text-slate-100">{text2}</span>
                {step === 3 && <span className="inline-block w-2.5 h-4.5 bg-emerald-400 animate-cursor-fast shadow-sm shadow-emerald-400/50" />}
              </div>

              {step >= 4 && (
                <div className="mt-2.5 bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80 text-xs text-slate-300 font-mono space-y-1 shadow-inner animate-in fade-in zoom-in-95 duration-300">
                  <p><span className="text-slate-500">&#123;</span></p>
                  <p className="pl-4">
                    <span className="text-pink-400">&quot;role&quot;</span>: <span className="text-emerald-300">&quot;{title}&quot;</span>,
                  </p>
                  <p className="pl-4">
                    <span className="text-pink-400">&quot;architecture&quot;</span>: <span className="text-emerald-300">&quot;Clean Architecture · DDD&quot;</span>,
                  </p>
                  <p className="pl-4">
                    <span className="text-pink-400">&quot;backend&quot;</span>: <span className="text-teal-300">&quot;ASP.NET Core · EF Core · C#&quot;</span>,
                  </p>
                  <p className="pl-4">
                    <span className="text-pink-400">&quot;frontend&quot;</span>: <span className="text-teal-300">&quot;Next.js · TypeScript · Tailwind&quot;</span>,
                  </p>
                  <p className="pl-4">
                    <span className="text-pink-400">&quot;database&quot;</span>: <span className="text-teal-300">&quot;PostgreSQL · SQL Server&quot;</span>,
                  </p>
                  <p className="pl-4">
                    <span className="text-pink-400">&quot;status&quot;</span>: <span className="text-emerald-400 font-bold">&quot;open_to_work&quot;</span>
                  </p>
                  <p><span className="text-slate-500">&#125;</span></p>
                </div>
              )}
            </div>
          )}

          {/* Final Prompt with Active Fast-Blinking Cursor */}
          {step >= 5 && (
            <div className="pt-2 flex items-center gap-1.5 animate-in fade-in duration-200">
              <span className="text-emerald-400 font-bold">➜</span>
              <span className="text-slate-500">~</span>
              <span className="inline-block w-2.5 h-4.5 bg-emerald-400 animate-cursor-fast align-middle ml-0.5 shadow-sm shadow-emerald-400/50" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
