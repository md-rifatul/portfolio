"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Profile } from "@/types/api";
import { Save, Upload, CheckCircle2, AlertCircle, User, FileText, Sparkles, Link as LinkIcon } from "lucide-react";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    portfolioService
      .getProfile()
      .then((data) => setProfile(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: "", text: "" });

    try {
      const updated = await portfolioService.updateProfile(profile);
      setProfile(updated);
      setMsg({ type: "success", text: "Profile updated and persisted successfully to database!" });
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        setProfile((prev) => ({
          ...prev,
          profileImageUrl: res.url,
          publicId: res.publicId,
        }));
        setMsg({ type: "success", text: "New avatar uploaded! Click 'Save Profile Changes' below to apply." });
      }
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Image upload failed." });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingResume(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        setProfile((prev) => ({
          ...prev,
          resumeUrl: res.url,
        }));
        setMsg({ type: "success", text: "New CV / Resume uploaded! Click 'Save Profile Changes' below to save." });
      }
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Resume upload failed." });
    } finally {
      setUploadingResume(false);
    }
  };

  if (loading) {
    return (
      <div className="text-slate-400 py-12 text-center space-y-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400 mx-auto" />
        <p className="text-xs font-semibold">Loading profile editor...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> CMS Editor
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Developer Profile Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Update your public personal bio, hero avatar image, resume PDF, location, and social links.
          </p>
        </div>
      </div>

      {msg.text && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl p-4 text-xs font-semibold ${
            msg.type === "success"
              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
              : "bg-red-500/10 border border-red-500/20 text-red-400"
          }`}
        >
          {msg.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-10 shadow-xl">
        {/* Avatar Upload Box */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-slate-800/80">
          <div className="relative">
            <div className="h-28 w-28 rounded-full overflow-hidden border-2 border-emerald-500/40 bg-slate-950 flex items-center justify-center flex-shrink-0 shadow-lg">
              {profile.profileImageUrl ? (
                <img
                  src={profile.profileImageUrl}
                  alt="Profile Avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-12 w-12 text-slate-700" />
              )}
            </div>
          </div>
          <div className="text-center sm:text-left space-y-2">
            <label className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 cursor-pointer transition shadow-md shadow-emerald-500/20">
              <Upload className="h-3.5 w-3.5" />
              {uploadingAvatar ? "Uploading Avatar..." : "Upload New Avatar Image"}
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            <p className="text-[11px] text-slate-500 max-w-sm leading-relaxed">
              Upload photo to Cloudinary / storage, then click "Save Profile Changes" below to persist.
            </p>
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              value={profile.name || ""}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Professional Title</label>
            <input
              type="text"
              value={profile.title || ""}
              onChange={(e) => setProfile({ ...profile, title: e.target.value })}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
            <input
              type="email"
              value={profile.email || ""}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone Number</label>
            <input
              type="text"
              value={profile.phone || ""}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Location</label>
            <input
              type="text"
              value={profile.location || ""}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          {/* Resume PDF File Upload & Direct URL */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300">Resume / CV URL (PDF)</label>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer">
                <FileText className="h-3.5 w-3.5" />
                {uploadingResume ? "Uploading PDF..." : "Upload CV File"}
                <input type="file" accept=".pdf,application/pdf" onChange={handleResumeUpload} className="hidden" />
              </label>
            </div>
            <input
              type="text"
              value={profile.resumeUrl || ""}
              onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })}
              placeholder="https://... or /uploads/resumes/CV.pdf"
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">GitHub Profile URL</label>
            <input
              type="text"
              value={profile.githubUrl || ""}
              onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">LinkedIn Profile URL</label>
            <input
              type="text"
              value={profile.linkedinUrl || ""}
              onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Short Hero Tagline Bio</label>
          <textarea
            rows={2}
            value={profile.shortBio || ""}
            onChange={(e) => setProfile({ ...profile, shortBio: e.target.value })}
            className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Long About Summary</label>
          <textarea
            rows={6}
            value={profile.longBio || ""}
            onChange={(e) => setProfile({ ...profile, longBio: e.target.value })}
            className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all leading-relaxed"
          />
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-lg shadow-emerald-500/20 disabled:opacity-50 hover:scale-[1.01]"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving Changes to Database..." : "Save Profile Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
