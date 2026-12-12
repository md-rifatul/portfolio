/* eslint-disable @next/next/no-img-element -- CMS previews accept images from any configured storage provider. */
"use client";

import { useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/api-client";
import { portfolioService } from "@/services/portfolioService";
import { getPreservedMediaUrls } from "@/lib/media-removal";
import { Project } from "@/types/api";
import { Plus, Edit2, Trash2, Image as ImageIcon, X, Sparkles, Search, Loader2 } from "lucide-react";

export default function AdminProjectsPage() {
  const [error, setError] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [techInput, setTechInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [mediaNotice, setMediaNotice] = useState("");
  const mediaBusy = saving || uploadingImage || removingImage;
  const [searchQuery, setSearchQuery] = useState("");

  const loadProjects = () => {
    portfolioService
      .getAdminProjects()
      .then(setProjects)
      .catch((error: unknown) => setError(error instanceof Error ? error.message : "Unable to load content. Please try again."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleOpenAdd = () => {
    setMediaNotice("");
    setEditingProject({
      title: "",
      shortDescription: "",
      fullDescription: "",
      technologies: [],
      imageUrls: [],
      thumbnailUrl: "",
      githubUrl: "",
      liveUrl: "",
      isFeatured: false,
      isPublished: true,
      displayOrder: 0,
    });
    setTechInput("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Project) => {
    setMediaNotice("");
    setEditingProject({ ...p });
    setTechInput((p.technologies || []).join(", "));
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;
    try {
      await portfolioService.deleteProject(id);
      loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete project. Please try again.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || mediaBusy) return;

    const techs = techInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const payload = {
      ...editingProject,
      technologies: techs,
    };

    try {
      setSaving(true);
      if (editingProject.id) {
        await portfolioService.updateProject(editingProject.id, payload);
      } else {
        await portfolioService.createProject(payload);
      }
      setIsModalOpen(false);
      loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save project. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, isThumbnail = false) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject || mediaBusy) return;

    setUploadingImage(true);
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        if (isThumbnail) {
          setEditingProject((prev) => ({ ...prev, thumbnailUrl: res.url, thumbnailPublicId: res.publicId }));
        } else {
          setEditingProject((prev) => ({
            ...prev,
            imageUrls: [...(prev?.imageUrls || []), res.url],
          }));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async (field: "thumbnail" | "gallery", url: string) => {
    if (!editingProject || mediaBusy) return;
    const id = editingProject.id;
    const saved = projects.find(project => project.id === id);
    const savedUrl = field === "thumbnail" ? saved?.thumbnailUrl || "" : saved?.imageUrls?.includes(url) ? url : "";
    const preserveUrls = getPreservedMediaUrls([url, savedUrl], field === "thumbnail" ? editingProject.imageUrls || [] : [editingProject.thumbnailUrl, ...(editingProject.imageUrls || []).filter(image => image !== url)], [editingProject.shortDescription, editingProject.fullDescription]);
    setRemovingImage(true);
    setError("");
    setMediaNotice("");
    try {
      const result = await portfolioService.removeMedia({ ownerType: id ? "project" : "upload", ...(id ? { ownerId: id, savedUrl } : {}), field, url, preserveUrls });
      const clearMedia = <T extends Partial<Project>>(project: T): T => field === "thumbnail"
        ? { ...project, thumbnailUrl: "", thumbnailPublicId: "" }
        : { ...project, imageUrls: (project.imageUrls || []).filter(image => image !== url) };
      setProjects(current => current.map(project => project.id === id ? clearMedia(project) : project));
      setEditingProject(current => current && current.id === id ? clearMedia(current) : current);
      setMediaNotice(result.storageStatus === "retained" ? "Image removed. The file is kept because it is still used elsewhere." : "Image removed immediately.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "The image could not be removed. Please try again.");
    } finally {
      setRemovingImage(false);
    }
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.shortDescription?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.technologies?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      {error && <div role="alert" className="admin-floating-error"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Project Directory
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">Software Projects Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create, update, and manage project architecture showcases and screenshot galleries.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-100 to-orange-100 px-4 py-2.5 text-sm font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 transition shadow-lg shadow-none"
        >
          <Plus className="h-4 w-4" /> Add New Project
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
        <input
          type="text"
          placeholder="Filter projects by name or technology..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-2xl border border-stone-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder-slate-500 focus:border-orange-600 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 w-full rounded-2xl bg-white border border-stone-200" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-slate-500 max-w-md mx-auto">
          No projects found. Click &quot;Add New Project&quot; to publish your first case study.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Project Details</th>
                  <th className="p-4">Technologies</th>
                  <th className="p-4">Status Flags</th>
                  <th className="p-4 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 font-normal">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-stone-100 transition-colors">
                    <td className="p-4 sm:px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-16 rounded-xl bg-stone-50 border border-stone-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {project.thumbnailUrl ? (
                            <img loading="lazy" decoding="async" width={160} height={100} src={resolveMediaUrl(project.thumbnailUrl)} alt={project.title} className="h-full w-full object-cover" />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-slate-700" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{project.title}</div>
                          <div className="text-xs text-slate-500 truncate max-w-xs">{project.shortDescription}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {project.technologies?.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="rounded-lg bg-orange-600/10 px-2 py-0.5 text-xs font-semibold text-orange-700 border border-orange-600/20"
                          >
                            {t}
                          </span>
                        ))}
                        {project.technologies?.length > 3 && (
                          <span className="text-xs text-slate-500 self-center">+{project.technologies.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {project.isFeatured ? (
                          <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-700 border border-amber-500/20">
                            Featured
                          </span>
                        ) : (
                          <span className="text-xs text-slate-600">Standard</span>
                        )}
                        {project.isPublished ? (
                          <span className="rounded-full bg-orange-600/10 px-2.5 py-0.5 text-xs font-bold text-orange-700 border border-orange-600/20">
                            Live
                          </span>
                        ) : (
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-slate-500">
                            Draft
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(project)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-slate-700 hover:bg-stone-200 hover:text-slate-900 transition"
                          title="Edit Project"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(project.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 hover:bg-rose-500/20 transition"
                          title="Delete Project"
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

      {isModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                {editingProject.id ? "Edit Project Details" : "Create New Project"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)} disabled={mediaBusy}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Project Title</label>
                  <input
                    type="text"
                    required
                    value={editingProject.title || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Technologies (comma separated)</label>
                  <input
                    type="text"
                    placeholder="ASP.NET Core, React, PostgreSQL"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Short Summary (Overview Card)</label>
                <textarea
                  rows={2}
                  required
                  value={editingProject.shortDescription || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, shortDescription: e.target.value })}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Technical Architecture & Case Study</label>
                <textarea
                  rows={5}
                  value={editingProject.fullDescription || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, fullDescription: e.target.value })}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-slate-900 focus:border-orange-600 focus:outline-none leading-relaxed"
                />
              </div>

              {/* Thumbnail & Gallery Screenshots */}
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Project Screenshots Gallery</h3>
                    <p className="text-xs text-slate-500">Upload primary thumbnail and multiple case screenshots.</p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-stone-100 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-stone-200 cursor-pointer">
                    <ImageIcon className="h-3.5 w-3.5 text-orange-700" />
                    {uploadingImage ? "Uploading..." : "Upload Screenshot"}
                    <input type="file" accept="image/*" disabled={mediaBusy} onChange={(e) => handleUploadImage(e, false)} className="hidden" />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cover Thumbnail Image</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingProject.thumbnailUrl || ""}
                      disabled={mediaBusy}
                      onChange={(e) => setEditingProject({ ...editingProject, thumbnailUrl: e.target.value, thumbnailPublicId: "" })}
                      placeholder="Cover Thumbnail Image URL"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-slate-900 font-mono"
                    />
                    {editingProject.thumbnailUrl && <button type="button" disabled={mediaBusy} onClick={() => handleRemoveImage("thumbnail", editingProject.thumbnailUrl!)} className="flex-shrink-0 inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50" aria-label="Remove cover thumbnail"><X size={14} /> Remove</button>}
                    <label className="flex-shrink-0 inline-flex items-center gap-1 rounded-xl bg-orange-600/10 border border-orange-600/20 px-3 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-600/20 cursor-pointer">
                      Upload File
                      <input type="file" accept="image/*" disabled={mediaBusy} onChange={(e) => handleUploadImage(e, true)} className="hidden" />
                    </label>
                  </div>
                </div>

                {(editingProject.imageUrls || []).length > 0 && (
                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Additional Screenshot Gallery</label>
                    <div className="flex flex-wrap gap-2.5">
                      {editingProject.imageUrls?.map((url, idx) => (
                        <div key={idx} className="relative h-20 w-28 rounded-xl border border-stone-200 bg-white overflow-hidden group">
                          <img loading="lazy" decoding="async" width={160} height={100} src={resolveMediaUrl(url)} alt={`Screenshot ${idx + 1}`} className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage("gallery", url)} disabled={mediaBusy}
                            className="absolute top-1 right-1 rounded-full bg-stone-50 p-1 text-rose-700 hover:bg-rose-500 hover:text-slate-900 transition"
                            title="Remove Image"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <p className="text-xs text-stone-500">Removal takes effect immediately.</p>
                {mediaNotice && <p role="status" className="text-xs text-orange-700">{mediaNotice}</p>}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">GitHub Repository URL</label>
                  <input
                    type="text"
                    value={editingProject.githubUrl || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, githubUrl: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Live Application URL</label>
                  <input
                    type="text"
                    value={editingProject.liveUrl || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingProject.isFeatured || false}
                    onChange={(e) => setEditingProject({ ...editingProject, isFeatured: e.target.checked })}
                    className="rounded border-stone-200 bg-stone-50 text-orange-600 focus:ring-orange-600 h-4 w-4"
                  />
                  <span>Feature on Homepage</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingProject.isPublished !== false}
                    onChange={(e) => setEditingProject({ ...editingProject, isPublished: e.target.checked })}
                    className="rounded border-stone-200 bg-stone-50 text-orange-600 focus:ring-orange-600 h-4 w-4"
                  />
                  <span>Published (Publicly Visible)</span>
                </label>
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)} disabled={mediaBusy}
                  className="rounded-2xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={mediaBusy}
                  className="rounded-2xl bg-gradient-to-r from-orange-100 to-orange-100 px-6 py-2.5 text-sm font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 shadow-md shadow-none flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin text-slate-950" />}
                  <span>{saving ? "Saving Project..." : "Save Project"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
