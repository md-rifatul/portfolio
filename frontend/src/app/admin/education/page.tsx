"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Education } from "@/types/api";
import { Plus, Edit2, Trash2, School, Calendar, Sparkles, X, Loader2 } from "lucide-react";

export default function AdminEducationPage() {
  const [error, setError] = useState("");
  const [educationList, setEducationList] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEdu, setEditingEdu] = useState<Partial<Education> | null>(null);

  const loadEducation = () => {
    portfolioService
      .getEducation()
      .then(setEducationList)
      .catch((error: unknown) => setError(error instanceof Error ? error.message : "Unable to load content. Please try again."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEducation();
  }, []);

  const handleOpenAdd = () => {
    setEditingEdu({
      institution: "",
      degree: "",
      fieldOfStudy: "",
      startDate: new Date().toISOString().split("T")[0],
      description: "",
      displayOrder: 0,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (edu: Education) => {
    setEditingEdu({
      ...edu,
      startDate: edu.startDate ? new Date(edu.startDate).toISOString().split("T")[0] : "",
      endDate: edu.endDate ? new Date(edu.endDate).toISOString().split("T")[0] : "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this education entry?")) return;
    try {
      await portfolioService.deleteEducation(id);
      loadEducation();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete education. Please try again.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEdu) return;

    try {
      setSaving(true);
      if (editingEdu.id) {
        await portfolioService.updateEducation(editingEdu.id, editingEdu);
      } else {
        await portfolioService.createEducation(editingEdu);
      }
      setIsModalOpen(false);
      loadEducation();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save education. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {error && <div role="alert" className="admin-floating-error"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Academic History
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">Education & Degrees CMS</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage universities, academic degrees, fields of study, coursework, and dates.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-100 to-orange-100 px-4 py-2.5 text-sm font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 transition shadow-lg shadow-none"
        >
          <Plus className="h-4 w-4" /> Add Education Record
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-16 w-full rounded-2xl bg-white border border-stone-200 skeleton-shimmer" />
          ))}
        </div>
      ) : educationList.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-slate-500 max-w-md mx-auto">
          No education history recorded yet. Click &quot;Add Education Record&quot; to add your degree.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Degree & University</th>
                  <th className="p-4">Field of Study</th>
                  <th className="p-4">Period</th>
                  <th className="p-4 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 font-normal">
                {educationList.map((edu) => (
                  <tr key={edu.id} className="hover:bg-stone-100 transition-colors">
                    <td className="p-4 sm:px-6">
                      <div className="font-bold text-slate-900 text-sm">{edu.degree}</div>
                      <div className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <School className="h-3.5 w-3.5 text-orange-700" />
                        <span>{edu.institution}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-slate-700">{edu.fieldOfStudy || "—"}</span>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-slate-700 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {new Date(edu.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} –{" "}
                          {edu.endDate ? new Date(edu.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Present"}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(edu)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-slate-700 hover:bg-stone-200 hover:text-slate-900 transition"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(edu.id)}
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
      {isModalOpen && editingEdu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="text-xl font-bold text-slate-900">
                {editingEdu.id ? "Edit Education Record" : "Add Education Record"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Degree Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. B.Sc. in Computer Science & Engineering"
                    value={editingEdu.degree || ""}
                    onChange={(e) => setEditingEdu({ ...editingEdu, degree: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Institution / University</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Premier University"
                    value={editingEdu.institution || ""}
                    onChange={(e) => setEditingEdu({ ...editingEdu, institution: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Field of Study / Specialization</label>
                <input
                  type="text"
                  placeholder="e.g. Software Engineering & Systems"
                  value={editingEdu.fieldOfStudy || ""}
                  onChange={(e) => setEditingEdu({ ...editingEdu, fieldOfStudy: e.target.value })}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Start Date</label>
                  <input
                    type="date"
                    required
                    value={editingEdu.startDate || ""}
                    onChange={(e) => setEditingEdu({ ...editingEdu, startDate: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">End Date</label>
                  <input
                    type="date"
                    value={editingEdu.endDate || ""}
                    onChange={(e) => setEditingEdu({ ...editingEdu, endDate: e.target.value })}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Academic Highlights & Honors</label>
                <textarea
                  rows={3}
                  value={editingEdu.description || ""}
                  onChange={(e) => setEditingEdu({ ...editingEdu, description: e.target.value })}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-orange-100 to-orange-100 px-5 py-2 text-sm font-bold text-slate-950 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin text-slate-950" />}
                  <span>{saving ? "Saving Education..." : "Save Education"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
