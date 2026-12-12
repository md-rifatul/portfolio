/* eslint-disable @next/next/no-img-element -- CMS previews accept images from any configured storage provider. */
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { portfolioService } from "@/services/portfolioService";
import { getPreservedMediaUrls } from "@/lib/media-removal";
import { resolveMediaUrl } from "@/lib/api-client";
import { Profile } from "@/types/api";
import { loadHomepageConfig, saveHomepageConfig } from "@/lib/homepageConfig";
import { Save, Upload, CheckCircle2, AlertCircle, FileText, Sparkles, Loader2, Globe, UserRound, Trash2 } from "lucide-react";

export default function AdminProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const savedProfile = useRef<Profile | null>(null);
  const savedFaviconUrl = useRef("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [removingMedia, setRemovingMedia] = useState(false);
  const mediaBusy = saving || uploadingAvatar || uploadingResume || uploadingFavicon || removingMedia;
  const [customFaviconUrl, setCustomFaviconUrl] = useState("");
  const [profileReady, setProfileReady] = useState(false);
  const [iconReady, setIconReady] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    portfolioService
      .getProfile()
      .then((data) => { savedProfile.current = data; setProfile(data); setProfileReady(true); })
      .catch(() => setMsg({ type: "error", text: "Profile settings could not be loaded. Reload this page before editing." }))
      .finally(() => setLoading(false));

    loadHomepageConfig()
      .then((cfg) => { savedFaviconUrl.current = cfg.customFaviconUrl || ""; setCustomFaviconUrl(savedFaviconUrl.current); setIconReady(true); })
      .catch(() => setMsg({ type: "error", text: "Browser icon settings could not be loaded. Please reload before changing the icon." }));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileReady || !iconReady || mediaBusy) return;
    setSaving(true);
    setMsg({ type: "", text: "" });

    try {
      const cfg = await loadHomepageConfig();
      const updated = await portfolioService.updateProfile(profile);
      savedProfile.current = updated;
      setProfile(updated);

      // Save custom favicon if changed
      const updatedCfg = { ...cfg, customFaviconUrl: customFaviconUrl.trim() };
      await saveHomepageConfig(updatedCfg);
      savedFaviconUrl.current = updatedCfg.customFaviconUrl;

      setMsg({ type: "success", text: "Profile and Browser Tab Icon updated successfully!" });
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  };

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || mediaBusy || !iconReady) return;

    setUploadingFavicon(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        const cfg = await loadHomepageConfig();
        const updatedCfg = { ...cfg, customFaviconUrl: res.url };
        await saveHomepageConfig(updatedCfg);
        savedFaviconUrl.current = res.url;
        setCustomFaviconUrl(res.url);
        router.refresh();
        setMsg({ type: "success", text: "New Browser Tab Favicon uploaded and updated live across the entire website!" });
      }
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Favicon upload failed." });
    } finally {
      setUploadingFavicon(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || mediaBusy || !profileReady) return;

    setUploadingAvatar(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        const saved = await portfolioService.getProfile();
        const updated = await portfolioService.updateProfile({
          ...saved,
          profileImageUrl: res.url,
          publicId: res.publicId,
        });
        savedProfile.current = savedProfile.current ? { ...savedProfile.current, profileImageUrl: updated.profileImageUrl, publicId: updated.publicId } : updated;
        setProfile(current => ({ ...current, profileImageUrl: updated.profileImageUrl, publicId: updated.publicId }));
        router.refresh();
        setMsg({ type: "success", text: "New profile picture uploaded and saved live to database!" });
      }
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Image upload failed." });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleProfileImageUrlChange = (value: string) => {
    setProfile((current) => ({ ...current, profileImageUrl: value, publicId: "" }));
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || mediaBusy || !profileReady) return;

    setUploadingResume(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        const saved = await portfolioService.getProfile();
        const updated = await portfolioService.updateProfile({
          ...saved,
          resumeUrl: res.url,
        });
        savedProfile.current = savedProfile.current ? { ...savedProfile.current, resumeUrl: updated.resumeUrl } : updated;
        setProfile(current => ({ ...current, resumeUrl: updated.resumeUrl }));
        router.refresh();
        setMsg({ type: "success", text: "New CV / Resume uploaded and saved live to database!" });
      }
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Resume upload failed." });
    } finally {
      setUploadingResume(false);
    }
  };

  const handleRemoveMedia = async (field: "profileImage" | "resume" | "favicon") => {
    if (mediaBusy || !profileReady || !iconReady) return;
    const url = field === "favicon" ? customFaviconUrl : field === "profileImage" ? profile.profileImageUrl || "" : profile.resumeUrl || "";
    const savedUrl = field === "favicon" ? savedFaviconUrl.current : field === "profileImage" ? savedProfile.current?.profileImageUrl || "" : savedProfile.current?.resumeUrl || "";
    const preserveUrls = getPreservedMediaUrls([url, savedUrl], [field !== "profileImage" ? profile.profileImageUrl : undefined, field !== "resume" ? profile.resumeUrl : undefined, field !== "favicon" ? customFaviconUrl : undefined], [profile.shortBio, profile.longBio]);
    setRemovingMedia(true);
    setMsg({ type: "", text: "" });
    try {
      const result = await portfolioService.removeMedia({ ownerType: field === "favicon" ? "homepage" : "profile", ownerId: field === "favicon" ? undefined : savedProfile.current?.id, field, url, savedUrl, preserveUrls });
      if (field === "favicon") {
        savedFaviconUrl.current = "";
        setCustomFaviconUrl("");
        void loadHomepageConfig().catch(() => {});
      } else if (field === "profileImage") {
        if (savedProfile.current) savedProfile.current = { ...savedProfile.current, profileImageUrl: "", publicId: "" };
        setProfile(current => ({ ...current, profileImageUrl: "", publicId: "" }));
      } else {
        if (savedProfile.current) savedProfile.current = { ...savedProfile.current, resumeUrl: "" };
        setProfile(current => ({ ...current, resumeUrl: "" }));
      }
      router.refresh();
      setMsg({ type: "success", text: result.storageStatus === "retained" ? "Removed immediately. The file is kept because it is still used elsewhere." : "Removed from the site immediately." });
    } catch (error) {
      setMsg({ type: "error", text: error instanceof Error ? error.message : "The file could not be removed. Please try again." });
    } finally {
      setRemovingMedia(false);
    }
  };

  if (loading) {
    return (
      <div className="text-slate-500 py-12 text-center space-y-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-600/30 border-t-orange-600 mx-auto" />
        <p className="text-sm font-semibold">Loading profile editor...</p>
      </div>
    );
  }

  const avatarDisplayUrl = profile.profileImageUrl ? resolveMediaUrl(profile.profileImageUrl) : "";
  const faviconDisplayUrl = customFaviconUrl ? resolveMediaUrl(customFaviconUrl) : avatarDisplayUrl;

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 uppercase tracking-widest mb-1.5 font-mono">
            <Sparkles className="h-3.5 w-3.5" /> CMS Editor
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">Developer Profile Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Update your public personal bio, hero profile picture, resume PDF, location, and social links.
          </p>
        </div>
      </div>

      {msg.text && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl p-4 text-sm font-semibold ${
            msg.type === "success"
              ? "bg-orange-600/10 border border-orange-600/20 text-orange-700"
              : "bg-red-500/10 border border-red-500/20 text-red-700"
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

      <form onSubmit={handleSave} className="space-y-8 rounded-3xl border border-stone-200 bg-white p-6 sm:p-10 shadow-xl">
        {/* Avatar Upload Box */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-stone-200">
          <div className="relative">
            <div className="h-28 w-28 rounded-2xl overflow-hidden border-2 border-orange-600/40 bg-stone-50 flex items-center justify-center flex-shrink-0 shadow-xl">
              {avatarDisplayUrl ? <img loading="lazy" decoding="async" width={112} height={112}
                src={avatarDisplayUrl}
                alt="Profile Avatar"
                className="h-full w-full object-cover"
              /> : <div className="flex flex-col items-center gap-2 text-stone-400"><UserRound size={30} strokeWidth={1.3} /><span className="text-[10px]">No photo uploaded</span></div>}
            </div>
          </div>
          <div className="text-center sm:text-left space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-100 to-orange-100 px-4 py-2 text-sm font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 cursor-pointer transition shadow-md shadow-none">
                <Upload className="h-3.5 w-3.5" />
                {uploadingAvatar ? "Uploading Photo..." : "Upload Profile Picture"}
                <input type="file" accept="image/*" disabled={mediaBusy || !profileReady} onChange={handleAvatarUpload} className="hidden" />
              </label>

              {profile.profileImageUrl && (
                <button
                  type="button"
                  onClick={() => handleRemoveMedia("profileImage")} disabled={mediaBusy || !profileReady || !iconReady}
                  className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-slate-500 hover:text-rose-700 text-sm transition cursor-pointer"
                >
                  Remove picture
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-mono text-slate-500">Or Paste Image URL Directly:</label>
              <input
                type="text"
                value={profile.profileImageUrl || ""}
                disabled={mediaBusy}
                onChange={(e) => handleProfileImageUrlChange(e.target.value)}
                placeholder="https://res.cloudinary.com/... or https://..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-600 focus:outline-none font-mono"
              />
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Uploads are saved to your profile. Removal takes effect immediately. Use Save Profile Changes after pasting a URL.
            </p>
          </div>
        </div>

        {/* Dedicated Browser Tab Icon (Favicon) Upload Box */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-stone-200 bg-stone-50 p-5 rounded-2xl border border-stone-200">
          <div className="flex flex-col items-center gap-2">
            {/* Live Browser Tab Mockup Preview */}
            <div className="w-52 rounded-t-xl bg-stone-100 border border-stone-300 px-3 py-1.5 flex items-center justify-between shadow-lg text-xs font-sans text-slate-700">
              <div className="flex items-center gap-2 truncate">
                <div className="h-4 w-4 rounded-full overflow-hidden bg-white border border-orange-600/50 shrink-0 flex items-center justify-center">
                  {faviconDisplayUrl ? <img loading="lazy" decoding="async" width={16} height={16}
                    src={faviconDisplayUrl}
                    alt="Favicon Tab Icon"
                    className="h-full w-full object-cover"
                  /> : <Globe size={11} className="text-stone-400" />}
                </div>
                <span className="truncate font-medium">{profile.name || "Portfolio"}</span>
              </div>
              <span className="text-slate-500 text-sm hover:text-slate-900 cursor-pointer ml-1">&times;</span>
            </div>
            <span className="text-xs font-mono text-orange-700 font-semibold tracking-wider uppercase">Live Tab Preview</span>
          </div>

          <div className="text-center sm:text-left space-y-3 flex-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-orange-700" />
                  <span>Browser Tab Favicon / Site Icon</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload any custom picture or logo to display as the browser tab icon across all pages.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 rounded-xl bg-orange-600/15 border border-orange-600/30 px-3.5 py-1.5 text-sm font-semibold text-orange-700 hover:bg-orange-600/25 cursor-pointer transition shadow-sm">
                <Upload className="h-3.5 w-3.5 text-orange-700" />
                {uploadingFavicon ? "Uploading Favicon..." : "Upload Custom Tab Icon"}
                <input type="file" accept="image/*" disabled={mediaBusy || !iconReady} onChange={handleFaviconUpload} className="hidden" />
              </label>
            </div>

            <div className="space-y-1">
              <input
                type="text"
                value={customFaviconUrl}
                disabled={mediaBusy}
                onChange={(e) => setCustomFaviconUrl(e.target.value)}
                placeholder="Custom Favicon URL (Leave blank to use Profile Photo automatically)"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-600 focus:outline-none font-mono"
              />
            </div>

            {customFaviconUrl && (
              <button
                type="button"
                onClick={() => handleRemoveMedia("favicon")} disabled={mediaBusy || !profileReady || !iconReady}
                className="text-xs text-slate-500 hover:text-orange-700 transition underline cursor-pointer"
              >
                &larr; Reset to use Profile Picture as Tab Icon
              </button>
            )}
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
            <input id="profile-name"
              type="text"
              value={profile.name || ""}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all"
            />
          </div>

          <div>
            <label htmlFor="profile-title" className="block text-sm font-semibold text-slate-700 mb-1.5">Professional Title</label>
            <input id="profile-title"
              type="text"
              value={profile.title || ""}
              onChange={(e) => setProfile({ ...profile, title: e.target.value })}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
            <input id="profile-email"
              type="email"
              value={profile.email || ""}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-sm font-semibold text-slate-700 mb-1.5">Phone Number</label>
            <input id="profile-phone"
              type="text"
              value={profile.phone || ""}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all"
            />
          </div>

          <div>
            <label htmlFor="profile-location" className="block text-sm font-semibold text-slate-700 mb-1.5">Location</label>
            <input id="profile-location"
              type="text"
              value={profile.location || ""}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all"
            />
          </div>

          {/* Resume PDF File Upload & Direct URL */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-700">Resume / CV URL (PDF)</label>
              <label className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 hover:text-orange-700 cursor-pointer">
                <FileText className="h-3.5 w-3.5" />
                {uploadingResume ? "Uploading PDF..." : "Upload CV File"}
                <input type="file" accept=".pdf,application/pdf" disabled={mediaBusy || !profileReady} onChange={handleResumeUpload} className="hidden" />
              </label>
            </div>
            <input
              type="text"
              value={profile.resumeUrl || ""}
              disabled={mediaBusy}
              onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })}
              placeholder="https://... or /uploads/resumes/CV.pdf"
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all font-mono"
            />
            {profile.resumeUrl && <div className="mt-2 flex flex-wrap items-center gap-4"><a href={resolveMediaUrl(profile.resumeUrl)} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-orange-700">Open current CV ↗</a><button type="button" disabled={mediaBusy || !profileReady || !iconReady} className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-rose-700" onClick={() => handleRemoveMedia("resume")}><Trash2 size={12} />Remove CV</button></div>}
            <p className="mt-2 text-xs leading-relaxed text-stone-500">Removal takes effect immediately. Leave this empty to hide the résumé button.</p>
          </div>

          <div>
            <label htmlFor="profile-githubUrl" className="block text-sm font-semibold text-slate-700 mb-1.5">GitHub Profile URL</label>
            <input id="profile-githubUrl"
              type="text"
              value={profile.githubUrl || ""}
              onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all"
            />
          </div>

          <div>
            <label htmlFor="profile-linkedinUrl" className="block text-sm font-semibold text-slate-700 mb-1.5">LinkedIn Profile URL</label>
            <input id="profile-linkedinUrl"
              type="text"
              value={profile.linkedinUrl || ""}
              onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all"
            />
          </div>
          {([
            ["websiteUrl", "Personal Website URL"],
            ["facebookUrl", "Facebook Profile URL"],
            ["twitterUrl", "X / Twitter Profile URL"],
          ] as const).map(([key, label]) => <div key={key}><label htmlFor={`profile-${key}`} className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label><input id={`profile-${key}`} type="url" value={profile[key] || ""} onChange={event => setProfile({ ...profile, [key]: event.target.value })} className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all" /></div>)}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Short Hero Tagline Bio</label>
          <textarea
            rows={2}
            value={profile.shortBio || ""}
            onChange={(e) => setProfile({ ...profile, shortBio: e.target.value })}
            className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Long About Summary</label>
          <textarea
            rows={6}
            value={profile.longBio || ""}
            onChange={(e) => setProfile({ ...profile, longBio: e.target.value })}
            className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-all leading-relaxed"
          />
        </div>

        <div className="pt-4 border-t border-stone-200 flex items-center justify-end">
          <button
            type="submit"
            disabled={mediaBusy || !profileReady || !iconReady}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-100 to-orange-100 px-6 py-3 text-sm font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 transition shadow-lg shadow-none disabled:opacity-75 disabled:cursor-not-allowed hover:scale-[1.01]"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin text-slate-950" /> : <Save className="h-4 w-4" />}
            <span>{saving ? "Saving Changes to Database..." : "Save Profile Changes"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
