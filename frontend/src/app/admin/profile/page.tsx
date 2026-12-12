/* eslint-disable @next/next/no-img-element -- CMS previews accept images from any configured storage provider. */
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { portfolioService } from "@/services/portfolioService";
import { getPreservedMediaUrls } from "@/lib/media-removal";
import { resolveMediaUrl } from "@/lib/api-client";
import { DocumentAssetField, ImageAssetField } from "@/components/admin/MediaAssetField";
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
        <ImageAssetField
          label="Profile photo"
          url={profile.profileImageUrl}
          disabled={mediaBusy || !profileReady || !iconReady}
          uploading={uploadingAvatar}
          onFileChange={handleAvatarUpload}
          onRemove={profile.profileImageUrl ? () => handleRemoveMedia("profileImage") : undefined}
        />

        <div className="admin-profile-media-group">
          <ImageAssetField
            label="Browser tab icon"
            url={customFaviconUrl}
            disabled={mediaBusy || !iconReady}
            uploading={uploadingFavicon}
            onFileChange={handleFaviconUpload}
            onRemove={customFaviconUrl ? () => handleRemoveMedia("favicon") : undefined}
          />
          <p>Uses your profile photo when no custom icon is selected.</p>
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

          <DocumentAssetField
            label="Résumé / CV"
            url={profile.resumeUrl}
            disabled={mediaBusy || !profileReady || !iconReady}
            uploading={uploadingResume}
            fileLabel="Upload PDF"
            onFileChange={handleResumeUpload}
            onRemove={profile.resumeUrl ? () => handleRemoveMedia("resume") : undefined}
          />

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
