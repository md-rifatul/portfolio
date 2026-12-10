"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { SkillCategory, Skill } from "@/types/api";
import { Plus, Edit2, Trash2, Code2, Sparkles, X, FolderPlus, Loader2 } from "lucide-react";

export default function AdminSkillsPage() {
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingCategory, setSavingCategory] = useState(false);
  const [savingSkill, setSavingSkill] = useState(false);

  // Category Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryOrder, setCategoryOrder] = useState(0);
  const [editingCategory, setEditingCategory] = useState<SkillCategory | null>(null);

  // Skill Modal
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Partial<Skill> | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const loadSkills = () => {
    portfolioService
      .getSkills()
      .then(setCategories)
      .catch((error: unknown) => setError(error instanceof Error ? error.message : "Unable to load content. Please try again."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryOrder(categories.length);
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: SkillCategory) => {
    setEditingCategory(cat);
    setCategoryName(cat.name);
    setCategoryOrder(cat.displayOrder);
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
          displayOrder: categoryOrder,
        });
      } else {
        await portfolioService.createSkillCategory({
          name: categoryName.trim(),
          displayOrder: categoryOrder,
        });
      }
      setIsCategoryModalOpen(false);
      loadSkills();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save category. Please try again.");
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
      setError(err instanceof Error ? err.message : "Failed to delete category. Please try again.");
    }
  };

  const handleOpenAddSkill = (catId: string) => {
    setSelectedCategoryId(catId);
    setEditingSkill({
      name: "",
      proficiency: 0,
      displayOrder: categories.find(category => category.id === catId)?.skills.length || 0,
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
    if (!editingSkill || !editingSkill.name?.trim()) return;

    try {
      setSavingSkill(true);
      if (editingSkill.id) {
        await portfolioService.updateSkill(editingSkill.id, {
          categoryId: selectedCategoryId,
          name: editingSkill.name.trim(),
          proficiency: editingSkill.proficiency ?? 0,
          displayOrder: editingSkill.displayOrder ?? 0,
        });
      } else {
        await portfolioService.createSkill({
          categoryId: selectedCategoryId,
          name: editingSkill.name.trim(),
          proficiency: 0,
          displayOrder: editingSkill.displayOrder ?? 0,
        });
      }
      setIsSkillModalOpen(false);
      loadSkills();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save skill. Please try again.");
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
      setError(err instanceof Error ? err.message : "Failed to delete skill. Please try again.");
    }
  };

  return (
    <div className="space-y-8">
      {error && <div role="alert" className="admin-floating-error"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Technical Matrix
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">Skills & Tech Stack CMS</h1>
          <p className="text-sm text-slate-500 mt-1">
            Organize your tools and technologies into clear categories. Skills appear as named tags on your portfolio.
          </p>
        </div>

        <button
          onClick={handleOpenAddCategory}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-100 to-orange-100 px-4 py-2.5 text-sm font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 transition shadow-lg shadow-none"
        >
          <FolderPlus className="h-4 w-4" /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 rounded-3xl bg-white border border-stone-200 skeleton-shimmer" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-slate-500 max-w-md mx-auto">
          No skill categories configured yet. Click &quot;Add Category&quot; to begin building your skill stack.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl space-y-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-stone-200 pb-4 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600/10 text-orange-700 border border-orange-600/20">
                      <Code2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 text-base">{cat.name}</h2>
                      <p className="text-xs text-slate-500">{cat.skills.length} skills recorded</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditCategory(cat)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-stone-100 transition"
                      title="Edit Category Name"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat)}
                      className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/10 transition"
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
                      className="flex items-center justify-between rounded-2xl bg-stone-50 p-3 border border-stone-200 hover:border-stone-300 transition"
                    >
                      <div className="flex-1 pr-4">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-slate-900">{skill.name}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditSkill(skill, cat.id)}
                          aria-label={`Edit ${skill.name}`}
                          className="p-1 text-slate-500 hover:text-slate-900"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSkill(skill.id)}
                          aria-label={`Delete ${skill.name}`}
                          className="p-1 text-rose-700 hover:text-rose-700"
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
                className="w-full flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-2.5 text-sm font-semibold text-slate-700 hover:border-orange-600/50 hover:text-orange-700 transition"
              >
                <Plus className="h-3.5 w-3.5" /> Add Skill to {cat.name}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingCategory ? "Edit Skill Category" : "New Skill Category"}
              </h2>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-500 hover:text-slate-900">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label htmlFor="skill-category-name" className="block text-sm font-semibold text-slate-700 mb-1.5">Category Name</label>
                <input
                  id="skill-category-name"
                  type="text"
                  required
                  placeholder="e.g. Backend Architecture, Databases, Cloud"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                />
              </div>
              <div><label htmlFor="skill-category-order" className="block text-sm font-semibold text-slate-700 mb-1.5">Display order</label><input id="skill-category-order" type="number" min={0} step={1} value={categoryOrder} onChange={event => setCategoryOrder(Math.max(0, Math.trunc(Number(event.target.value) || 0)))} className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none" /><p className="mt-1 text-xs text-slate-500">Lower numbers appear first.</p></div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="rounded-xl bg-gradient-to-r from-orange-100 to-orange-100 px-5 py-2 text-sm font-bold text-slate-950 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingSkill.id ? "Edit Skill" : "Add Technical Skill"}
              </h2>
              <button onClick={() => setIsSkillModalOpen(false)} className="text-slate-500 hover:text-slate-900">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSkill} className="space-y-4">
              <div>
                <label htmlFor="skill-name" className="block text-sm font-semibold text-slate-700 mb-1.5">Skill Name</label>
                <input
                  id="skill-name"
                  type="text"
                  required
                  placeholder="e.g. ASP.NET Core Clean Architecture"
                  value={editingSkill.name || ""}
                  onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                />
              </div>
              <div><label htmlFor="skill-order" className="block text-sm font-semibold text-slate-700 mb-1.5">Display order</label><input id="skill-order" type="number" min={0} step={1} value={editingSkill.displayOrder ?? 0} onChange={event => setEditingSkill({ ...editingSkill, displayOrder: Math.max(0, Math.trunc(Number(event.target.value) || 0)) })} className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none" /><p className="mt-1 text-xs text-slate-500">Lower numbers appear first within this category.</p></div>
              <p className="text-xs leading-relaxed text-slate-500">Displayed by name in this category. Your work and projects demonstrate how you use this skill.</p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSkillModalOpen(false)}
                  className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSkill}
                  className="rounded-xl bg-gradient-to-r from-orange-100 to-orange-100 px-5 py-2 text-sm font-bold text-slate-950 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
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
