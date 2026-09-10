"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { resolveMediaUrl } from "@/lib/api-client";
import { Profile } from "@/types/api";
import { getHomepageConfig, saveHomepageConfig } from "@/lib/homepageConfig";
import { Save, Upload, CheckCircle2, AlertCircle, User, FileText, Sparkles, Image as ImageIcon, ExternalLink, Loader2, Globe } from "lucide-react";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [customFaviconUrl, setCustomFaviconUrl] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    portfolioService
      .getProfile()
      .then((data) => setProfile(data))
      .catch(console.error)
      .finally(() => setLoading(false));

    const cfg = getHomepageConfig();
    if (cfg.customFaviconUrl) {
      setCustomFaviconUrl(cfg.customFaviconUrl);
    }
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: "", text: "" });

    try {
      const updated = await portfolioService.updateProfile(profile);
      setProfile(updated);

      // Save custom favicon if changed
      const cfg = getHomepageConfig();
      const updatedCfg = { ...cfg, customFaviconUrl: customFaviconUrl.trim() };
      saveHomepageConfig(updatedCfg);

      setMsg({ type: "success", text: "Profile and Browser Tab Icon updated successfully!" });
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  };

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFavicon(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        setCustomFaviconUrl(res.url);
        const cfg = getHomepageConfig();
        const updatedCfg = { ...cfg, customFaviconUrl: res.url };
        saveHomepageConfig(updatedCfg);
        setMsg({ type: "success", text: "New Browser Tab Favicon uploaded and updated live across the entire website!" });
      }
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Favicon upload failed." });
    } finally {
      setUploadingFavicon(false);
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
        const updated = {
          ...profile,
          profileImageUrl: res.url,
          publicId: res.publicId,
        };
        setProfile(updated);
        // Automatically persist to database
        await portfolioService.updateProfile(updated);
        setMsg({ type: "success", text: "New profile picture uploaded and saved live to database!" });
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
        const updated = {
          ...profile,
          resumeUrl: res.url,
        };
        setProfile(updated);
        // Automatically persist to database
        await portfolioService.updateProfile(updated);
        setMsg({ type: "success", text: "New CV / Resume uploaded and saved live to database!" });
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

  const avatarDisplayUrl = profile.profileImageUrl ? resolveMediaUrl(profile.profileImageUrl) : "/avatar.jpg";

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5 font-mono">
            <Sparkles className="h-3.5 w-3.5" /> CMS Editor
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Developer Profile Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Update your public personal bio, hero profile picture, resume PDF, location, and social links.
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
            <div className="h-28 w-28 rounded-2xl overflow-hidden border-2 border-emerald-500/40 bg-slate-950 flex items-center justify-center flex-shrink-0 shadow-xl">
              <img
                src={avatarDisplayUrl}
                alt="Profile Avatar"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="text-center sm:text-left space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 cursor-pointer transition shadow-md shadow-emerald-500/20">
                <Upload className="h-3.5 w-3.5" />
                {uploadingAvatar ? "Uploading Photo..." : "Upload Profile Picture"}
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>

              {profile.profileImageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setProfile({ ...profile, profileImageUrl: "" });
                    setMsg({ type: "success", text: "Profile picture reset. Click 'Save Profile Changes' below to persist." });
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:text-rose-400 text-xs transition cursor-pointer"
                >
                  Remove Custom Picture
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-400">Or Paste Image URL Directly:</label>
              <input
                type="text"
                value={profile.profileImageUrl || ""}
                onChange={(e) => setProfile({ ...profile, profileImageUrl: e.target.value })}
                placeholder="https://res.cloudinary.com/... or https://..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none font-mono"
              />
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Whatever image you upload or link here will be immediately displayed as your profile picture on the homepage and about page!
            </p>
          </div>
        </div>

        {/* Dedicated Browser Tab Icon (Favicon) Upload Box */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-slate-800/80 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/60">
          <div className="flex flex-col items-center gap-2">
            {/* Live Browser Tab Mockup Preview */}
            <div className="w-52 rounded-t-xl bg-[#1e293b]/90 border border-slate-700/80 px-3 py-1.5 flex items-center justify-between shadow-lg text-[11px] font-sans text-slate-200">
              <div className="flex items-center gap-2 truncate">
                <div className="h-4 w-4 rounded-full overflow-hidden bg-slate-900 border border-emerald-400/50 shrink-0 flex items-center justify-center">
                  <img
                    src={customFaviconUrl ? resolveMediaUrl(customFaviconUrl) : avatarDisplayUrl}
                    alt="Favicon Tab Icon"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="truncate font-medium">{profile.name || "Rifatul Islam"}</span>
              </div>
              <span className="text-slate-400 text-xs hover:text-white cursor-pointer ml-1">&times;</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 font-semibold tracking-wider uppercase">Live Tab Preview</span>
          </div>

          <div className="text-center sm:text-left space-y-3 flex-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Browser Tab Favicon / Site Icon</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Upload any custom picture or logo to display as the browser tab icon across all pages.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer transition shadow-sm">
                <Upload className="h-3.5 w-3.5 text-emerald-400" />
                {uploadingFavicon ? "Uploading Favicon..." : "Upload Custom Tab Icon"}
                <input type="file" accept="image/*" onChange={handleFaviconUpload} className="hidden" />
              </label>
            </div>

            <div className="space-y-1">
              <input
                type="text"
                value={customFaviconUrl}
                onChange={(e) => setCustomFaviconUrl(e.target.value)}
                placeholder="Custom Favicon URL (Leave blank to use Profile Photo automatically)"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none font-mono"
              />
            </div>

            {customFaviconUrl && (
              <button
                type="button"
                onClick={() => {
                  setCustomFaviconUrl("");
                  const cfg = getHomepageConfig();
                  const updatedCfg = { ...cfg, customFaviconUrl: "" };
                  saveHomepageConfig(updatedCfg);
                  setMsg({ type: "success", text: "Reset to automatically use your Profile Avatar as tab favicon!" });
                }}
                className="text-[11px] text-slate-400 hover:text-emerald-400 transition underline cursor-pointer"
              >
                &larr; Reset to use Profile Picture as Tab Icon
              </button>
            )}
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
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-lg shadow-emerald-500/20 disabled:opacity-75 disabled:cursor-not-allowed hover:scale-[1.01]"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin text-slate-950" /> : <Save className="h-4 w-4" />}
            <span>{saving ? "Saving Changes to Database..." : "Save Profile Changes"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
