"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { portfolioService } from "@/services/portfolioService";
import { Profile } from "@/types/api";
import { Mail, Send, CheckCircle2, AlertCircle, Sparkles, MapPin, Clock, MessageSquare, ShieldCheck } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required (min 2 characters)"),
  email: z.string().email("Valid email address is required"),
  subject: z.string().min(3, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters long"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    portfolioService
      .getProfile()
      .then(setProfile)
      .catch(console.error);
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      await portfolioService.submitContact(data);
      setSubmitted(true);
      reset();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="inner-page min-h-screen bg-[#030712] text-slate-100 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Direct Inquiries
          </div>
          <h1 className="text-4xl font-black text-white sm:text-5xl tracking-tight">Get in Touch</h1>
          <p className="mt-3 text-sm text-slate-400 max-w-xl mx-auto">
            Have a project inquiry, engineering opportunity, or technical discussion in mind? Send a message directly below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Direct Info & Response Expectation */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-8 space-y-6 shadow-xl">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-emerald-400" />
                  <span>Let's Discuss Solutions</span>
                </h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  I typically respond to new recruitment, consulting, and collaboration inquiries within 24 hours.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3.5 rounded-2xl bg-slate-950/70 p-3.5 border border-slate-800/60">
                  <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400 border border-emerald-500/20">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Response Window</p>
                    <p className="text-xs font-bold text-slate-200">Within 24 business hours</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl bg-slate-950/70 p-3.5 border border-slate-800/60">
                  <div className="rounded-xl bg-teal-500/10 p-2 text-teal-400 border border-teal-500/20">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-slate-500">Direct Email</p>
                    {profile?.email ? (
                      <a
                        href={`mailto:${profile.email}`}
                        className="text-xs font-bold text-slate-200 hover:text-emerald-300 transition-colors truncate block"
                      >
                        {profile.email}
                      </a>
                    ) : (
                      <p className="text-xs font-medium text-slate-400">Direct message form below</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl bg-slate-950/70 p-3.5 border border-slate-800/60">
                  <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-400 border border-indigo-500/20">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Work Preferences</p>
                    <p className="text-xs font-bold text-slate-200">
                      {profile?.location ? `${profile.location} • Remote / Hybrid` : "Remote & Hybrid Positions"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-center gap-3">
                <span className="relative flex h-3 w-3 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
                <p className="text-xs text-emerald-300 font-medium">
                  Currently accepting software engineering interview invitations & contract roles.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
              {submitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="inline-flex rounded-2xl bg-emerald-500/10 p-4 text-emerald-400 border border-emerald-500/20 mb-1 animate-bounce">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>
                  <h2 className="text-2xl font-black text-white">Message Sent Successfully!</h2>
                  <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out. Your message has been safely recorded in the inbox. I will review it and get back to you promptly.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-md shadow-emerald-500/20"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  {errorMsg && (
                    <div className="flex items-center gap-2.5 rounded-2xl bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400 font-medium">
                      <AlertCircle className="h-5 w-5 flex-shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">Your Full Name</label>
                      <input
                        {...register("name")}
                        placeholder="John Doe"
                        className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                      />
                      {errors.name && <p className="mt-1.5 text-[11px] text-red-400">{errors.name.message}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
                      <input
                        {...register("email")}
                        type="email"
                        placeholder="john@company.com"
                        className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                      />
                      {errors.email && <p className="mt-1.5 text-[11px] text-red-400">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Subject</label>
                    <input
                      {...register("subject")}
                      placeholder="e.g. Software Engineer Opportunity / Project Inquiry"
                      className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                    />
                    {errors.subject && <p className="mt-1.5 text-[11px] text-red-400">{errors.subject.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Message Content</label>
                    <textarea
                      {...register("message")}
                      rows={5}
                      placeholder="Share details about the role, project scope, team, or opportunity..."
                      className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all leading-relaxed"
                    />
                    {errors.message && <p className="mt-1.5 text-[11px] text-red-400">{errors.message.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    {submitting ? (
                      "Sending Message..."
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
