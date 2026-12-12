/* eslint-disable @next/next/no-img-element -- CMS previews accept images from any configured storage provider. */
"use client";

import { useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/api-client";
import { portfolioService } from "@/services/portfolioService";
import { getPreservedMediaUrls } from "@/lib/media-removal";
import { Achievement } from "@/types/api";
import { Plus, Edit2, Trash2, Award, ExternalLink, Calendar, Building2, Upload, Sparkles, X, Loader2 } from "lucide-react";

export default function AdminAchievementsPage() {
  const [error, setError] = useState("");
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAch, setEditingAch] = useState<Partial<Achievement> | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [mediaNotice, setMediaNotice] = useState("");
  const mediaBusy = saving || uploadingImage || removingImage;

  const loadAchievements = () => {
    portfolioService
      .getAchievements()
      .then(setAchievements)
      .catch((error: unknown) => setError(error instanceof Error ? error.message : "Unable to load content. Please try again."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAchievements();
  }, []);

  const handleOpenAdd = () => {
    setMediaNotice("");
    setEditingAch({
      title: "",
      organization: "",
      date: new Date().toISOString().split("T")[0],
      description: "",
      certificateUrl: "",
      imageUrl: "",
      displayOrder: 0,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ach: Achievement) => {
    setMediaNotice("");
    setEditingAch({
      ...ach,
      date: ach.date ? new Date(ach.date).toISOString().split("T")[0] : "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this achievement record?")) return;
    try {
      await portfolioService.deleteAchievement(id);
      loadAchievements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete achievement. Please try again.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAch || mediaBusy) return;

    try {
      setSaving(true);
      if (editingAch.id) {
        await portfolioService.updateAchievement(editingAch.id, editingAch);
      } else {
        await portfolioService.createAchievement(editingAch);
      }
      setIsModalOpen(false);
      loadAchievements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save achievement. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingAch || mediaBusy) return;

    setUploadingImage(true);
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        setEditingAch((prev) => ({ ...prev, imageUrl: res.url, imagePublicId: res.publicId }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!editingAch?.imageUrl || mediaBusy) return;
    const { id, imageUrl: url } = editingAch;
    const savedUrl = achievements.find(achievement => achievement.id === id)?.imageUrl || "";
    const preserveUrls = getPreservedMediaUrls([url, savedUrl], [editingAch.certificateUrl], [editingAch.description]);
    setRemovingImage(true);
    setError("");
    setMediaNotice("");
    try {
      const result = await portfolioService.removeMedia({ ownerType: id ? "achievement" : "upload", ...(id ? { ownerId: id, savedUrl } : {}), field: "image", url, preserveUrls });
      setAchievements(current => current.map(achievement => achievement.id === id ? { ...achievement, imageUrl: "", imagePublicId: "" } : achievement));
      setEditingAch(current => current && current.id === id ? { ...current, imageUrl: "", imagePublicId: "" } : current);
      setMediaNotice(result.storageStatus === "retained" ? "Image removed. The file is kept because it is still used elsewhere." : "Image removed immediately.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "The image could not be removed. Please try again.");
    } finally {
      setRemovingImage(false);
    }
  };

  return (
    <div className="space-y-8">
      {error && <div role="alert" className="admin-floating-error"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Awards & Certifications
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">Honors & Achievements CMS</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage competitive championships, certifications, honors, organizations, and credential links.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-100 to-orange-100 px-4 py-2.5 text-sm font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 transition shadow-lg shadow-none"
        >
          <Plus className="h-4 w-4" /> Add Achievement
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-16 w-full rounded-2xl bg-white border border-stone-200 skeleton-shimmer" />
          ))}
        </div>
      ) : achievements.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-slate-500 max-w-md mx-auto">
          No achievements published yet. Click &quot;Add Achievement&quot; to showcase your awards.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Achievement & Organization</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Certificate</th>
                  <th className="p-4 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 font-normal">
                {achievements.map((ach) => (
                  <tr key={ach.id} className="hover:bg-stone-100 transition-colors">
                    <td className="p-4 sm:px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="h-11 w-14 rounded-xl bg-stone-50 border border-stone-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {ach.imageUrl ? (
                            <img loading="lazy" decoding="async" width={160} height={100} src={resolveMediaUrl(ach.imageUrl)} alt={ach.title} className="h-full w-full object-cover" />
                          ) : (
                            <Award className="h-4 w-4 text-orange-700" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{ach.title}</div>
                          <div className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <Building2 className="h-3 w-3 text-orange-700" />
                            <span>{ach.organization}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-slate-700 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        <span>{new Date(ach.date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {ach.certificateUrl ? (
                        <a
                          href={ach.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-orange-700 hover:text-orange-700 font-semibold"
                        >
                          <span>Link</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="p-4 text-right sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(ach)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-slate-700 hover:bg-stone-200 hover:text-slate-900 transition"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(ach.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 hover:bg-rose-500/20 transition"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Form */}
      {isModalOpen && editingAch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="text-xl font-bold text-slate-900">
                {editingAch.id ? "Edit Achievement Record" : "Add Achievement Record"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} disabled={mediaBusy} className="text-slate-500 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Honor / Certification Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. National Hackathon Champion"
                    value={editingAch.title || ""}
                    onChange={(e) => setEditingAch({ ...editingAch, title: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Issuing Organization</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Microsoft / IEEE / BUET"
                    value={editingAch.organization || ""}
                    onChange={(e) => setEditingAch({ ...editingAch, organization: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date Received</label>
                  <input
                    type="date"
                    required
                    value={editingAch.date || ""}
                    onChange={(e) => setEditingAch({ ...editingAch, date: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Certificate URL / Verification Link</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={editingAch.certificateUrl || ""}
                    disabled={mediaBusy}
                    onChange={(e) => setEditingAch({ ...editingAch, certificateUrl: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Award Image Upload */}
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">Award Certificate Image</span>
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-stone-100 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-stone-200 cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-orange-700" />
                    {uploadingImage ? "Uploading..." : "Upload Award Photo"}
                    <input type="file" accept="image/*" disabled={mediaBusy} onChange={handleUploadImage} className="hidden" />
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="https://... or upload photo above"
                  value={editingAch.imageUrl || ""}
                  disabled={mediaBusy}
                  onChange={(e) => setEditingAch({ ...editingAch, imageUrl: e.target.value, imagePublicId: "" })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-slate-900 font-mono"
                />
                {editingAch.imageUrl && <button type="button" disabled={mediaBusy} onClick={handleRemoveImage} className="inline-flex items-center gap-1 text-xs text-rose-700 hover:text-rose-900 disabled:opacity-50"><X size={13} /> Remove award image</button>}
                <p className="text-xs text-stone-500">Removal takes effect immediately.</p>
                {mediaNotice && <p role="status" className="text-xs text-orange-700">{mediaNotice}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description & Key Highlights</label>
                <textarea
                  rows={3}
                  value={editingAch.description || ""}
                  onChange={(e) => setEditingAch({ ...editingAch, description: e.target.value })}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)} disabled={mediaBusy}
                  className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={mediaBusy}
                  className="rounded-xl bg-gradient-to-r from-orange-100 to-orange-100 px-5 py-2 text-sm font-bold text-slate-950 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin text-slate-950" />}
                  <span>{saving ? "Saving Achievement..." : "Save Achievement"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
