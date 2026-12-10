"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { portfolioService } from "@/services/portfolioService";
import { Profile } from "@/types/api";
import { Mail, Send, CheckCircle2, AlertCircle, Sparkles, MapPin, MessageSquare } from "lucide-react";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required (min 2 characters)").max(100, "Name cannot exceed 100 characters"),
  email: z.string().trim().email("Valid email address is required"),
  subject: z.string().trim().min(3, "Subject is required").max(200, "Subject cannot exceed 200 characters"),
  message: z.string().trim().min(10, "Message must be at least 10 characters long"),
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
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b75a2b] uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Direct Inquiries
          </div>
          <h1 className="text-4xl font-semibold text-[#202522] sm:text-5xl tracking-tight">Get in Touch</h1>
          <p className="mt-3 text-sm text-stone-600 max-w-xl mx-auto">
            Have a project inquiry, engineering opportunity, or technical discussion in mind? Send a message directly below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Direct Info & Response Expectation */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-[#202522] tracking-tight flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-[#b75a2b]" />
                  <span>Let’s discuss your next project</span>
                </h2>
                <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                  Send a message using the form or the published contact details.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {profile?.email?.trim() && <div className="flex items-center gap-3.5 rounded-2xl bg-stone-50 p-3.5 border border-stone-200">
                  <div className="rounded-xl bg-orange-50 p-2 text-[#b75a2b] border border-orange-200">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-slate-500">Direct Email</p>
                      <a
                        href={`mailto:${profile.email}`}
                        className="text-xs font-bold text-stone-800 hover:text-[#b75a2b] transition-colors truncate block"
                      >
                        {profile.email}
                      </a>
                  </div>
                </div>}

                {profile?.location?.trim() && <div className="flex items-center gap-3.5 rounded-2xl bg-stone-50 p-3.5 border border-stone-200">
                  <div className="rounded-xl bg-orange-50 p-2 text-[#b75a2b] border border-orange-200">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Location</p>
                    <p className="text-xs font-bold text-stone-800">
                      {profile.location}
                    </p>
                  </div>
                </div>}
              </div>

            </div>
          </div>

          {/* Right Column: Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-10 shadow-sm ">
              {submitted ? (
                <div role="status" className="text-center py-10 space-y-4">
                  <div className="inline-flex rounded-2xl bg-orange-50 p-4 text-[#b75a2b] border border-orange-200 mb-1 ">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>
                  <h2 className="text-2xl font-semibold text-[#202522]">Message Sent Successfully!</h2>
                  <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out. Your message has been delivered to the inbox.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-4 rounded-xl bg-gradient-to-r from-[#e97935] to-[#e97935] px-6 py-2.5 text-xs font-bold text-slate-950 hover:from-[#e97935] hover:to-[#e97935] transition shadow-md shadow-stone-900/5"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  {errorMsg && (
                    <div role="alert" className="flex items-center gap-2.5 rounded-2xl bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400 font-medium">
                      <AlertCircle className="h-5 w-5 flex-shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-stone-700 mb-1.5">Your Full Name</label>
                      <input
                        {...register("name")}
                        id="contact-name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "contact-name-error" : undefined}
                        autoComplete="name"
                        maxLength={100}
                        placeholder="Your name"
                        className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-[#202522] placeholder-slate-500 focus:border-orange-200 focus:outline-none focus:ring-1 focus:ring-orange-300 transition-all"
                      />
                      {errors.name && <p id="contact-name-error" className="mt-1.5 text-[11px] text-red-400">{errors.name.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-stone-700 mb-1.5">Email Address</label>
                      <input
                        {...register("email")}
                        id="contact-email"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "contact-email-error" : undefined}
                        autoComplete="email"
                        type="email"
                        placeholder="Your email address"
                        className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-[#202522] placeholder-slate-500 focus:border-orange-200 focus:outline-none focus:ring-1 focus:ring-orange-300 transition-all"
                      />
                      {errors.email && <p id="contact-email-error" className="mt-1.5 text-[11px] text-red-400">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-semibold text-stone-700 mb-1.5">Subject</label>
                    <input
                      {...register("subject")}
                        maxLength={200}
                        id="contact-subject"
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                      placeholder="What would you like to discuss?"
                      className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-[#202522] placeholder-slate-500 focus:border-orange-200 focus:outline-none focus:ring-1 focus:ring-orange-300 transition-all"
                    />
                    {errors.subject && <p id="contact-subject-error" className="mt-1.5 text-[11px] text-red-400">{errors.subject.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-stone-700 mb-1.5">Message Content</label>
                    <textarea
                      {...register("message")}
                        id="contact-message"
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? "contact-message-error" : undefined}
                      rows={5}
                      placeholder="Share details about the role, project scope, team, or opportunity..."
                      className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-[#202522] placeholder-slate-500 focus:border-orange-200 focus:outline-none focus:ring-1 focus:ring-orange-300 transition-all leading-relaxed"
                    />
                    {errors.message && <p id="contact-message-error" className="mt-1.5 text-[11px] text-red-400">{errors.message.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#e97935] to-[#e97935] py-3.5 text-xs font-bold text-slate-950 hover:from-[#e97935] hover:to-[#e97935] transition-all shadow-lg shadow-stone-900/5 disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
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
