"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { SkillCategory, Skill } from "@/types/api";
import { Plus, Edit2, Trash2, Code2, Sparkles, X, FolderPlus, Loader2 } from "lucide-react";

export default function AdminSkillsPage() {
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingCategory, setSavingCategory] = useState(false);
  const [savingSkill, setSavingSkill] = useState(false);

  // Category Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<SkillCategory | null>(null);

  // Skill Modal
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Partial<Skill> | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const loadSkills = () => {
    setLoading(true);
    portfolioService
      .getSkills()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: SkillCategory) => {
    setEditingCategory(cat);
    setCategoryName(cat.name);
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    try {
      setSavingCategory(true);
      if (editingCategory) {
        await portfolioService.updateSkillCategory(editingCategory.id, {
          name: categoryName.trim(),
          displayOrder: editingCategory.displayOrder ?? 0,
        });
      } else {
        await portfolioService.createSkillCategory({
          name: categoryName.trim(),
          displayOrder: categories.length,
        });
      }
      setIsCategoryModalOpen(false);
      loadSkills();
    } catch (err) {
      console.error("Failed to save category", err);
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (cat: SkillCategory) => {
    if (!confirm(`Are you sure you want to delete "${cat.name}" and all its skills?`)) return;
    try {
      await portfolioService.deleteSkillCategory(cat.id);
      loadSkills();
    } catch (err) {
      console.error("Failed to delete category", err);
    }
  };

  const handleOpenAddSkill = (catId: string) => {
    setSelectedCategoryId(catId);
    setEditingSkill({
      name: "",
      proficiency: 85,
      displayOrder: 0,
    });
    setIsSkillModalOpen(true);
  };

  const handleOpenEditSkill = (skill: Skill, catId: string) => {
    setSelectedCategoryId(catId);
    setEditingSkill({ ...skill });
    setIsSkillModalOpen(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill || !editingSkill.name) return;

    try {
      setSavingSkill(true);
      if (editingSkill.id) {
        await portfolioService.updateSkill(editingSkill.id, {
          categoryId: selectedCategoryId,
          name: editingSkill.name,
          proficiency: editingSkill.proficiency ?? 85,
          displayOrder: editingSkill.displayOrder ?? 0,
        });
      } else {
        await portfolioService.createSkill({
          categoryId: selectedCategoryId,
          name: editingSkill.name,
          proficiency: editingSkill.proficiency ?? 85,
          displayOrder: editingSkill.displayOrder ?? 0,
        });
      }
      setIsSkillModalOpen(false);
      loadSkills();
    } catch (err) {
      console.error("Failed to save skill", err);
    } finally {
      setSavingSkill(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    if (!confirm("Are you sure you want to delete this skill?")) return;
    try {
      await portfolioService.deleteSkill(id);
      loadSkills();
    } catch (err) {
      console.error("Failed to delete skill", err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Technical Matrix
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Skills & Tech Stack CMS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Group tools, frameworks, and proficiencies into customizable domain categories.
          </p>
        </div>

        <button
          onClick={handleOpenAddCategory}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-lg shadow-emerald-500/20"
        >
          <FolderPlus className="h-4 w-4" /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 rounded-3xl bg-slate-900/30 border border-slate-800/80 skeleton-shimmer" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-12 text-center text-slate-400 max-w-md mx-auto">
          No skill categories configured yet. Click "Add Category" to begin building your skill stack.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 shadow-xl space-y-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <Code2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="font-bold text-white text-base">{cat.name}</h2>
                      <p className="text-[11px] text-slate-500">{cat.skills.length} skills recorded</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditCategory(cat)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      title="Edit Category Name"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat)}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition"
                      title="Delete Category"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Skills list */}
                <div className="space-y-3">
                  {cat.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-center justify-between rounded-2xl bg-slate-950/70 p-3 border border-slate-800/60 hover:border-slate-700 transition"
                    >
                      <div className="flex-1 pr-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-semibold text-xs text-white">{skill.name}</span>
                          <span className="font-mono text-[11px] font-bold text-emerald-400">{skill.proficiency}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                            style={{ width: `${skill.proficiency}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditSkill(skill, cat.id)}
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSkill(skill.id)}
                          className="p-1 text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleOpenAddSkill(cat.id)}
                className="w-full flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-700/80 bg-slate-950/40 p-2.5 text-xs font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300 transition"
              >
                <Plus className="h-3.5 w-3.5" /> Add Skill to {cat.name}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white">
                {editingCategory ? "Edit Skill Category" : "New Skill Category"}
              </h2>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Backend Architecture, Databases, Cloud"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-slate-950 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {savingCategory && <Loader2 className="h-4 w-4 animate-spin text-slate-950" />}
                  <span>{savingCategory ? "Saving Category..." : "Save Category"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Skill Modal */}
      {isSkillModalOpen && editingSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white">
                {editingSkill.id ? "Edit Skill" : "Add Technical Skill"}
              </h2>
              <button onClick={() => setIsSkillModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSkill} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Skill Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ASP.NET Core Clean Architecture"
                  value={editingSkill.name || ""}
                  onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">Proficiency Rating</label>
                  <span className="font-mono text-xs font-bold text-emerald-400">{editingSkill.proficiency}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={editingSkill.proficiency || 80}
                  onChange={(e) => setEditingSkill({ ...editingSkill, proficiency: parseInt(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSkillModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSkill}
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-slate-950 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {savingSkill && <Loader2 className="h-4 w-4 animate-spin text-slate-950" />}
                  <span>{savingSkill ? "Saving Skill..." : "Save Skill"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
