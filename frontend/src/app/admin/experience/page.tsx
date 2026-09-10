"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Experience } from "@/types/api";
import { Plus, Edit2, Trash2, Building2, Calendar, Sparkles, X, Briefcase, Loader2 } from "lucide-react";

export default function AdminExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<Partial<Experience> | null>(null);
  const [techInput, setTechInput] = useState("");

  const loadExperiences = () => {
    setLoading(true);
    portfolioService
      .getExperiences()
      .then(setExperiences)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadExperiences();
  }, []);

  const handleOpenAdd = () => {
    setEditingExp({
      company: "",
      position: "",
      description: "",
      employmentType: "Full-Time",
      startDate: new Date().toISOString().split("T")[0],
      currentlyWorking: true,
      technologies: [],
      displayOrder: 0,
    });
    setTechInput("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (exp: Experience) => {
    setEditingExp({
      ...exp,
      startDate: exp.startDate ? new Date(exp.startDate).toISOString().split("T")[0] : "",
      endDate: exp.endDate ? new Date(exp.endDate).toISOString().split("T")[0] : "",
    });
    setTechInput((exp.technologies || []).join(", "));
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this experience record?")) return;
    try {
      await portfolioService.deleteExperience(id);
      loadExperiences();
    } catch (err) {
      console.error("Failed to delete experience", err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp) return;

    const techs = techInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const payload = {
      ...editingExp,
      technologies: techs,
      endDate: editingExp.currentlyWorking ? null : editingExp.endDate,
    };

    try {
      setSaving(true);
      if (editingExp.id) {
        await portfolioService.updateExperience(editingExp.id, payload as any);
      } else {
        await portfolioService.createExperience(payload as any);
      }
      setIsModalOpen(false);
      loadExperiences();
    } catch (err) {
      console.error("Failed to save experience", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Career History
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Professional Experience CMS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage company roles, employment dates, achievements, and tech stack tags.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-lg shadow-emerald-500/20"
        >
          <Plus className="h-4 w-4" /> Add Experience Entry
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 w-full rounded-2xl bg-slate-900/40 border border-slate-800/80 skeleton-shimmer" />
          ))}
        </div>
      ) : experiences.length === 0 ? (
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-12 text-center text-slate-400 max-w-md mx-auto">
          No experience records added yet. Click "Add Experience Entry" to record your roles.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/40 shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800/80 bg-slate-950/60 text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Role & Organization</th>
                  <th className="p-4">Period</th>
                  <th className="p-4">Type</th>
                  <th className="p-4 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-normal">
                {experiences.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 sm:px-6">
                      <div className="font-bold text-white text-sm">{exp.position}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Building2 className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{exp.company}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-xs text-slate-300 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} –{" "}
                          {exp.currentlyWorking
                            ? "Present"
                            : exp.endDate
                            ? new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                            : "Present"}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/20">
                        {exp.employmentType}
                      </span>
                    </td>
                    <td className="p-4 text-right sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(exp)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(exp.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition"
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
      {isModalOpen && editingExp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <h2 className="text-xl font-bold text-white">
                {editingExp.id ? "Edit Work Experience" : "Add Work Experience Entry"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Position / Role Title</label>
                  <input
                    type="text"
                    required
                    value={editingExp.position || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, position: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Company Name</label>
                  <input
                    type="text"
                    required
                    value={editingExp.company || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, company: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Employment Type</label>
                  <select
                    value={editingExp.employmentType || "Full-Time"}
                    onChange={(e) => setEditingExp({ ...editingExp, employmentType: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Technologies (comma separated)</label>
                  <input
                    type="text"
                    placeholder="ASP.NET Core, C#, EF Core, PostgreSQL"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Start Date</label>
                  <input
                    type="date"
                    required
                    value={editingExp.startDate || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, startDate: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">End Date</label>
                  <input
                    type="date"
                    disabled={editingExp.currentlyWorking}
                    value={editingExp.endDate || ""}
                    onChange={(e) => setEditingExp({ ...editingExp, endDate: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none disabled:opacity-40"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="currentlyWorking"
                  checked={editingExp.currentlyWorking || false}
                  onChange={(e) => setEditingExp({ ...editingExp, currentlyWorking: e.target.checked })}
                  className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-emerald-500 h-4 w-4"
                />
                <label htmlFor="currentlyWorking" className="text-xs text-slate-300 font-semibold cursor-pointer">
                  Currently working here (Present Role)
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Role Contributions & Achievements</label>
                <textarea
                  rows={4}
                  required
                  value={editingExp.description || ""}
                  onChange={(e) => setEditingExp({ ...editingExp, description: e.target.value })}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-slate-950 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin text-slate-950" />}
                  <span>{saving ? "Saving Experience..." : "Save Experience"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
