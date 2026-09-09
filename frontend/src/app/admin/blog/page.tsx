"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { BlogPost, Category } from "@/types/api";
import { Plus, Edit2, Trash2, BookOpen, Calendar, Upload, Sparkles, X, Image as ImageIcon } from "lucide-react";

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<BlogPost> | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [isNewCategoryMode, setIsNewCategoryMode] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [postsRes, catsRes] = await Promise.all([
        portfolioService.getAdminBlogPosts().catch(() => portfolioService.getBlogPosts().catch(() => [])),
        portfolioService.getBlogCategories().catch(() => []),
      ]);
      setPosts(postsRes || []);
      setCategories(catsRes || []);
    } catch (err) {
      console.error("Failed to load blog data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingPost({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      featuredImageUrl: "",
      tags: [],
      isPublished: true,
      imageUrls: [],
      categoryId: undefined,
    });
    setTagInput("");
    setCustomCategoryName("");
    setIsNewCategoryMode(categories.length === 0);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (post: BlogPost) => {
    setEditingPost({ ...post });
    setTagInput((post.tags || []).join(", "));
    setCustomCategoryName("");
    setIsNewCategoryMode(false);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog post?")) return;
    try {
      await portfolioService.deleteBlogPost(id);
      loadData();
    } catch (err) {
      console.error("Failed to delete post", err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;

    const tags = tagInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    let finalCategoryId = editingPost.categoryId || undefined;

    // If user typed a custom category
    if (isNewCategoryMode && customCategoryName.trim()) {
      const trimmed = customCategoryName.trim();
      const existing = categories.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
      if (existing) {
        finalCategoryId = existing.id;
      } else {
        try {
          const newCat = await portfolioService.createBlogCategory({ name: trimmed });
          if (newCat && newCat.id) {
            finalCategoryId = newCat.id;
            setCategories((prev) => [...prev, newCat]);
          }
        } catch (catErr) {
          console.error("Failed creating category", catErr);
        }
      }
    }

    const payload = {
      ...editingPost,
      categoryId: finalCategoryId,
      tags,
    };

    try {
      if (editingPost.id) {
        await portfolioService.updateBlogPost(editingPost.id, payload as any);
      } else {
        await portfolioService.createBlogPost(payload as any);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error("Failed to save post", err);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, isFeatured = true) => {
    const file = e.target.files?.[0];
    if (!file || !editingPost) return;

    setUploadingImage(true);
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        if (isFeatured) {
          setEditingPost((prev) => ({ ...prev, featuredImageUrl: res.url }));
        } else {
          setEditingPost((prev) => ({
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Technical Publications
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Engineering Articles & Blog CMS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Publish software architecture insights, technical tutorials, and engineering deep dives.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-lg shadow-emerald-500/20"
        >
          <Plus className="h-4 w-4" /> Write Article
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 w-full rounded-2xl bg-slate-900/40 border border-slate-800/80 skeleton-shimmer" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-12 text-center text-slate-400 max-w-md mx-auto">
          No articles written yet. Click "Write Article" to publish your first insight.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/40 shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800/80 bg-slate-950/60 text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Article Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-normal">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 sm:px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-16 rounded-xl bg-slate-950 border border-slate-800/80 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {post.featuredImageUrl ? (
                            <img src={post.featuredImageUrl} alt={post.title} className="h-full w-full object-cover" />
                          ) : (
                            <BookOpen className="h-5 w-5 text-slate-700" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-white text-sm">{post.title}</div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs">{post.excerpt}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 border border-emerald-500/20">
                        {post.categoryName || "General"}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                        {post.isPublished ? "Live" : "Draft"}
                      </span>
                    </td>
                    <td className="p-4 text-right sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(post)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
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
      {isModalOpen && editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <h2 className="text-xl font-bold text-white">
                {editingPost.id ? "Edit Engineering Article" : "Write New Article"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Article Title</label>
                  <input
                    type="text"
                    required
                    value={editingPost.title || ""}
                    onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">Category</label>
                    {categories.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewCategoryMode(!isNewCategoryMode);
                          if (!isNewCategoryMode) {
                            setCustomCategoryName("");
                          }
                        }}
                        className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition"
                      >
                        {isNewCategoryMode ? "← Choose Existing" : "+ Type New Category"}
                      </button>
                    )}
                  </div>

                  {isNewCategoryMode || categories.length === 0 ? (
                    <div className="space-y-1">
                      <input
                        type="text"
                        placeholder="e.g. .NET Architecture, DevOps, Database"
                        value={customCategoryName}
                        onChange={(e) => setCustomCategoryName(e.target.value)}
                        className="w-full rounded-2xl border border-emerald-500/50 bg-slate-950 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
                      />
                      <p className="text-[10px] text-slate-500">
                        Type any category name. It will be created and assigned automatically.
                      </p>
                    </div>
                  ) : (
                    <select
                      value={editingPost.categoryId || ""}
                      onChange={(e) => {
                        if (e.target.value === "__new__") {
                          setIsNewCategoryMode(true);
                          setCustomCategoryName("");
                        } else {
                          setEditingPost({ ...editingPost, categoryId: e.target.value || undefined });
                        }
                      }}
                      className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="">Select Category (Optional)</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                      <option value="__new__" className="text-emerald-400 font-semibold">
                        + Type New Category...
                      </option>
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Short Excerpt (Summary for Cards)</label>
                <textarea
                  rows={2}
                  required
                  value={editingPost.excerpt || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Article Body (Markdown Formatted)</label>
                <textarea
                  rows={8}
                  required
                  value={editingPost.content || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none font-mono leading-relaxed"
                />
              </div>

              {/* Featured Cover Image Upload */}
              <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Featured Article Cover Photo</span>
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-emerald-400" />
                    {uploadingImage ? "Uploading..." : "Upload Cover"}
                    <input type="file" accept="image/*" onChange={(e) => handleUploadImage(e, true)} className="hidden" />
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="https://... or upload photo above"
                  value={editingPost.featuredImageUrl || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, featuredImageUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="Architecture, CleanCode, ASP.NET Core, EF Core"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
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
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-slate-950"
                >
                  Save & Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
