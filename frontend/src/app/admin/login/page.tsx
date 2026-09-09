"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowLeft, KeyRound, Sparkles } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@gmail.com");
  const [password, setPassword] = useState("Admin@12345!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await portfolioService.login({ email, password });
      if (res.token) {
        localStorage.setItem("admin_token", res.token);
        router.push("/admin");
      } else {
        setError(res.message || "Invalid credentials.");
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please verify API backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail("admin@gmail.com");
    setPassword("Admin@12345!");
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col items-center justify-center p-4 relative">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md rounded-3xl border border-slate-800/80 bg-slate-900/60 p-8 sm:p-10 shadow-2xl backdrop-blur-2xl relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 mb-6 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Public Portfolio
        </Link>

        <div className="text-center mb-8">
          <div className="inline-flex rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 p-3 text-slate-950 shadow-lg shadow-emerald-500/20 mb-3">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Admin CMS Portal</h1>
          <p className="text-xs text-slate-400 mt-1">Authenticate to manage portfolio database & content</p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2.5 rounded-2xl bg-red-500/10 border border-red-500/20 p-3.5 text-xs text-red-400 font-medium">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Administrator Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-lg shadow-emerald-500/20 disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99] mt-2"
          >
            {loading ? "Authenticating session..." : "Sign In to Management Dashboard"}
          </button>
        </form>

        {/* 1-Click Demo Fill */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 text-center space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Seeded Default Credentials:</span>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1"
            >
              <KeyRound className="h-3 w-3" /> Auto-Fill
            </button>
          </div>
          <div className="rounded-xl bg-slate-950 p-2.5 border border-slate-800 font-mono text-[11px] text-emerald-400/90 text-left flex items-center justify-between">
            <span>admin@gmail.com / Admin@12345!</span>
          </div>
        </div>
      </div>
    </div>
  );
}
