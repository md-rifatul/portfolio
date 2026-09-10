"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Project } from "@/types/api";
import { Plus, Edit2, Trash2, Image as ImageIcon, X, Sparkles, Search, Loader2 } from "lucide-react";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [techInput, setTechInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const loadProjects = () => {
    setLoading(true);
    portfolioService
      .getAdminProjects()
      .then(setProjects)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleOpenAdd = () => {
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
      console.error("Failed to delete project", err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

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
      console.error("Failed to save project", err);
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, isThumbnail = false) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;

    setUploadingImage(true);
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        if (isThumbnail) {
          setEditingProject((prev) => ({ ...prev, thumbnailUrl: res.url }));
        } else {
          setEditingProject((prev) => ({
            ...prev,
            imageUrls: [...(prev?.imageUrls || []), res.url],
          }));
        }
      }
    } catch (err) {
      console.error("Image upload failed", err);
    } finally {
      setUploadingImage(false);
    }
  };

  const removeGalleryImage = (idxToRemove: number) => {
    if (!editingProject) return;
    setEditingProject((prev) => ({
      ...prev,
      imageUrls: (prev?.imageUrls || []).filter((_, idx) => idx !== idxToRemove),
    }));
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.shortDescription?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.technologies?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Project Directory
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Software Projects Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Create, update, and manage project architecture showcases and screenshot galleries.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-lg shadow-emerald-500/20"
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
          className="w-full rounded-2xl border border-slate-800 bg-slate-900/60 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 w-full rounded-2xl bg-slate-900/40 border border-slate-800/80" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-12 text-center text-slate-400 max-w-md mx-auto">
          No projects found. Click "Add New Project" to publish your first case study.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/40 shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800/80 bg-slate-950/60 text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Project Details</th>
                  <th className="p-4">Technologies</th>
                  <th className="p-4">Status Flags</th>
                  <th className="p-4 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-normal">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 sm:px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-16 rounded-xl bg-slate-950 border border-slate-800/80 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {project.thumbnailUrl ? (
                            <img src={project.thumbnailUrl} alt={project.title} className="h-full w-full object-cover" />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-slate-700" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-white text-sm">{project.title}</div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs">{project.shortDescription}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {project.technologies?.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="rounded-lg bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/20"
                          >
                            {t}
                          </span>
                        ))}
                        {project.technologies?.length > 3 && (
                          <span className="text-[10px] text-slate-500 self-center">+{project.technologies.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {project.isFeatured ? (
                          <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/20">
                            Featured
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-600">Standard</span>
                        )}
                        {project.isPublished ? (
                          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                            Live
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                            Draft
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(project)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition"
                          title="Edit Project"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(project.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <h2 className="text-xl font-bold text-white tracking-tight">
                {editingProject.id ? "Edit Project Details" : "Create New Project"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Project Title</label>
                  <input
                    type="text"
                    required
                    value={editingProject.title || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Technologies (comma separated)</label>
                  <input
                    type="text"
                    placeholder="ASP.NET Core, React, PostgreSQL"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Short Summary (Overview Card)</label>
                <textarea
                  rows={2}
                  required
                  value={editingProject.shortDescription || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, shortDescription: e.target.value })}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Technical Architecture & Case Study</label>
                <textarea
                  rows={5}
                  value={editingProject.fullDescription || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, fullDescription: e.target.value })}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none leading-relaxed"
                />
              </div>

              {/* Thumbnail & Gallery Screenshots */}
              <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-3">
                  <div>
                    <h3 className="text-xs font-bold text-white">Project Screenshots Gallery</h3>
                    <p className="text-[11px] text-slate-400">Upload primary thumbnail and multiple case screenshots.</p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer">
                    <ImageIcon className="h-3.5 w-3.5 text-emerald-400" />
                    {uploadingImage ? "Uploading..." : "Upload Screenshot"}
                    <input type="file" accept="image/*" onChange={(e) => handleUploadImage(e, false)} className="hidden" />
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Cover Thumbnail Image</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingProject.thumbnailUrl || ""}
                      onChange={(e) => setEditingProject({ ...editingProject, thumbnailUrl: e.target.value })}
                      placeholder="Cover Thumbnail Image URL"
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white font-mono"
                    />
                    <label className="flex-shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 cursor-pointer">
                      Upload File
                      <input type="file" accept="image/*" onChange={(e) => handleUploadImage(e, true)} className="hidden" />
                    </label>
                  </div>
                </div>

                {(editingProject.imageUrls || []).length > 0 && (
                  <div className="pt-2">
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Additional Screenshot Gallery</label>
                    <div className="flex flex-wrap gap-2.5">
                      {editingProject.imageUrls?.map((url, idx) => (
                        <div key={idx} className="relative h-20 w-28 rounded-xl border border-slate-800 bg-slate-900 overflow-hidden group">
                          <img src={url} alt={`Screenshot ${idx + 1}`} className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(idx)}
                            className="absolute top-1 right-1 rounded-full bg-slate-950/80 p-1 text-rose-400 hover:bg-rose-500 hover:text-white transition"
                            title="Remove Image"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">GitHub Repository URL</label>
                  <input
                    type="text"
                    value={editingProject.githubUrl || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, githubUrl: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Live Application URL</label>
                  <input
                    type="text"
                    value={editingProject.liveUrl || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingProject.isFeatured || false}
                    onChange={(e) => setEditingProject({ ...editingProject, isFeatured: e.target.checked })}
                    className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-emerald-500 h-4 w-4"
                  />
                  <span>Feature on Homepage</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingProject.isPublished !== false}
                    onChange={(e) => setEditingProject({ ...editingProject, isPublished: e.target.checked })}
                    className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-emerald-500 h-4 w-4"
                  />
                  <span>Published (Publicly Visible)</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-2xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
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
