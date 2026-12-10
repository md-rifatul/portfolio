"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Layers3, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { portfolioService } from "@/services/portfolioService";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true); setError("");
    try {
      const result = await portfolioService.login({ email:email.trim(), password });
      if (result.token) { localStorage.setItem("admin_token", result.token); router.replace("/admin"); }
      else setError(result.message || "That email and password don’t match. Please try again.");
    } catch (error) { setError(error instanceof Error ? error.message : "We couldn’t sign you in. Please try again."); }
    finally { setLoading(false); }
  };
  return <div className="admin-login"><section className="admin-login-story"><Link href="/" className="admin-login-wordmark">Portfolio<span>.</span></Link><div className="admin-login-story-content"><p className="admin-eyebrow">A WORKSPACE FOR YOUR NEXT CHAPTER</p><h2>Good work<br />deserves a<br /><span>great story.</span></h2><p>Your ideas, your projects, your perspective. Bring it all together in a portfolio that feels like you.</p></div><span className="admin-login-story-footer">MADE WITH PURPOSE. MANAGED BY YOU.</span><span className="admin-login-decoration" aria-hidden="true"><Layers3 size={180} strokeWidth={.7} /></span></section><section className="admin-login-form-area"><div className="admin-login-form-card"><Link href="/" className="admin-login-back"><ArrowLeft size={13} />Back to portfolio</Link><span className="admin-login-icon"><ShieldCheck size={22} strokeWidth={1.5} /></span><h1>Welcome back<span className="admin-orange">.</span></h1><p className="admin-login-intro">Sign in to your workspace.<br />Your portfolio’s next chapter starts here.</p>{error && <div role="alert" id="login-error" className="admin-alert admin-alert-error">{error}</div>}<form onSubmit={handleLogin}><div><label htmlFor="admin-email">Email address</label><div className="admin-login-input"><Mail size={15} /><input id="admin-email" name="email" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required disabled={loading} aria-describedby={error ? "login-error" : undefined} /></div></div><div><label htmlFor="admin-password">Password</label><div className="admin-login-input"><LockKeyhole size={15} /><input id="admin-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Your password" required disabled={loading} aria-describedby={error ? "login-error" : undefined} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="admin-login-password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></div></div><button type="submit" disabled={loading} className="admin-button admin-button-dark">{loading ? <><span className="admin-spinner" style={{width:14,height:14,borderTopColor:"#fff"}} />Signing in…</> : <>Sign in to workspace <ArrowRight size={16} /></>}</button></form><p className="admin-login-footnote"><LockKeyhole size={11} />A private space for your creative work.</p></div></section></div>;
}
