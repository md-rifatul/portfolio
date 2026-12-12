/* eslint-disable @next/next/no-img-element -- CMS previews accept images from any configured storage provider. */
"use client";

import { useEffect, useState, useRef } from "react";
import { resolveMediaUrl } from "@/lib/api-client";
import { portfolioService } from "@/services/portfolioService";
import { getPreservedMediaUrls } from "@/lib/media-removal";
import { BlogPost, Category } from "@/types/api";
import {
  Plus,
  Edit2,
  Trash2,
  BookOpen,

  Upload,
  Sparkles,
  X,
  Eye,
  Code2,

  Heading2,
  Heading3,
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Table as TableIcon,
  Minus,
  Link as LinkIcon,

  Loader2,
} from "lucide-react";
import MarkdownRenderer from "@/components/MarkdownRenderer";

export default function AdminBlogPage() {
  const [error, setError] = useState("");
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<BlogPost> | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [isNewCategoryMode, setIsNewCategoryMode] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [mediaNotice, setMediaNotice] = useState("");
  const mediaBusy = saving || uploadingImage || removingImage;
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const loadData = async () => {
    try {
      const [postsRes, catsRes] = await Promise.all([
        portfolioService.getAdminBlogPosts(),
        portfolioService.getBlogCategories(),
      ]);
      setPosts(postsRes || []);
      setCategories(catsRes || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load blog data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, []);

  const handleOpenAdd = () => {
    setMediaNotice("");
    setEditingPost({
      title: "",
      slug: "",
      excerpt: "",
      content: `## Introduction\n\nWrite your introduction here...\n\n### Key Principles\n\n- Principle 1: Maintainable & Scalable\n- Principle 2: Decoupled Architecture\n- Principle 3: Testable Interfaces\n\n\`\`\`csharp\npublic class ExampleService {\n    public void Execute() {\n        Console.WriteLine("Clean Architecture in .NET");\n    }\n}\n\`\`\`\n\n> [!TIP]\n> Always keep business logic isolated from external frameworks.\n\n## Conclusion\n\nSummarize the key takeaways here.`,
      featuredImageUrl: "",
      tags: [],
      isPublished: true,
      imageUrls: [],
      categoryId: undefined,
    });
    setTagInput("");
    setCustomCategoryName("");
    setIsNewCategoryMode(categories.length === 0);
    setEditorTab("write");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (post: BlogPost) => {
    setMediaNotice("");
    setEditingPost({ ...post });
    setTagInput((post.tags || []).join(", "));
    setCustomCategoryName("");
    setIsNewCategoryMode(false);
    setEditorTab("write");
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog post?")) return;
    try {
      await portfolioService.deleteBlogPost(id);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post. Please try again.");
    }
  };

  // Helper to insert markdown template at cursor
  const insertMarkdown = (prefix: string, suffix: string = "", defaultText: string = "") => {
    if (!textareaRef.current || !editingPost) return;
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = editingPost.content || "";
    const selectedText = currentText.substring(start, end) || defaultText;

    const newContent =
      currentText.substring(0, start) +
      prefix +
      selectedText +
      suffix +
      currentText.substring(end);

    setEditingPost({ ...editingPost, content: newContent });

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selectedText.length
      );
    }, 50);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || mediaBusy) return;

    const tags = tagInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    let finalCategoryId = editingPost.categoryId || undefined;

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
          setError(catErr instanceof Error ? catErr.message : "Failed creating category. Please try again.");
        }
      }
    }

    const payload = {
      ...editingPost,
      categoryId: finalCategoryId,
      tags,
    };

    try {
      setSaving(true);
      if (editingPost.id) {
        await portfolioService.updateBlogPost(editingPost.id, payload);
      } else {
        await portfolioService.createBlogPost(payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save post. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, isFeatured = true) => {
    const file = e.target.files?.[0];
    if (!file || !editingPost || mediaBusy) return;

    setUploadingImage(true);
    try {
      const res = await portfolioService.uploadImage(file);
      if (res.url) {
        if (isFeatured) {
          setEditingPost((prev) => ({ ...prev, featuredImageUrl: res.url, featuredImagePublicId: res.publicId }));
        } else {
          setEditingPost((prev) => ({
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

  const handleRemoveImage = async () => {
    if (!editingPost?.featuredImageUrl || mediaBusy) return;
    const { id, featuredImageUrl: url } = editingPost;
    const savedUrl = posts.find(post => post.id === id)?.featuredImageUrl || "";
    const preserveUrls = getPreservedMediaUrls([url, savedUrl], editingPost.imageUrls || [], [editingPost.excerpt, editingPost.content]);
    setRemovingImage(true);
    setError("");
    setMediaNotice("");
    try {
      const result = await portfolioService.removeMedia({ ownerType: id ? "blog" : "upload", ...(id ? { ownerId: id, savedUrl } : {}), field: "featuredImage", url, preserveUrls });
      setPosts(current => current.map(post => post.id === id ? { ...post, featuredImageUrl: "", featuredImagePublicId: "" } : post));
      setEditingPost(current => current && current.id === id ? { ...current, featuredImageUrl: "", featuredImagePublicId: "" } : current);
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
            <Sparkles className="h-3.5 w-3.5" /> Technical Publications
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">Engineering Articles &amp; Blog CMS</h1>
          <p className="text-sm text-slate-500 mt-1">
            Write software architecture insights, code tutorials, and technical deep-dives with rich Markdown formatting and live preview.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-100 to-orange-100 px-5 py-2.5 text-sm font-mono font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 transition shadow-lg shadow-none cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Write Article
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 w-full rounded-2xl bg-white border border-stone-200 skeleton-shimmer" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-slate-500 max-w-md mx-auto">
          No articles written yet. Click &quot;Write Article&quot; to publish your first insight.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Article Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 font-normal">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-stone-100 transition-colors">
                    <td className="p-4 sm:px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-16 rounded-xl bg-stone-50 border border-stone-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {post.featuredImageUrl ? (
                            <img loading="lazy" decoding="async" width={160} height={100} src={resolveMediaUrl(post.featuredImageUrl)} alt={post.title} className="h-full w-full object-cover" />
                          ) : (
                            <BookOpen className="h-5 w-5 text-slate-700" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{post.title}</div>
                          <div className="text-xs text-slate-500 truncate max-w-xs">{post.excerpt}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="rounded-lg bg-orange-600/10 px-2.5 py-1 text-xs font-semibold text-orange-700 border border-orange-600/20">
                        {post.categoryName || "General"}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-orange-600/10 px-2.5 py-0.5 text-xs font-bold text-orange-700 border border-orange-600/20">
                        {post.isPublished ? "Live" : "Draft"}
                      </span>
                    </td>
                    <td className="p-4 text-right sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(post)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-slate-700 hover:bg-stone-200 hover:text-slate-900 transition cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 hover:bg-rose-500/20 transition cursor-pointer"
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

      {/* ARTICLE EDITOR MODAL WITH RICH MARKDOWN TOOLBAR & LIVE PREVIEW */}
      {isModalOpen && editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-3xl border border-stone-200 bg-white p-5 sm:p-8 shadow-2xl space-y-6 my-6 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-600/10 text-orange-700 border border-orange-600/20">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {editingPost.id ? "Edit Engineering Article" : "Write New Engineering Article"}
                  </h2>
                  <p className="text-sm text-slate-500">Use Markdown syntax for headers, code blocks, callouts, and lists.</p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)} disabled={mediaBusy}
                className="rounded-xl bg-white p-2 text-slate-500 hover:text-slate-900 border border-stone-200 hover:bg-rose-500/20 hover:border-rose-500/30 hover:text-rose-700 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              {/* Title & Category Row */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5 font-mono">Article Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Clean Architecture: Building Maintainable & Scalable Software"
                    value={editingPost.title || ""}
                    onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-600 focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-semibold text-slate-700 font-mono">Category</label>
                    {categories.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewCategoryMode(!isNewCategoryMode);
                          if (!isNewCategoryMode) setCustomCategoryName("");
                        }}
                        className="text-xs font-semibold text-orange-700 hover:text-orange-700 transition cursor-pointer"
                      >
                        {isNewCategoryMode ? "← Choose Existing" : "+ Type New Category"}
                      </button>
                    )}
                  </div>

                  {isNewCategoryMode || categories.length === 0 ? (
                    <input
                      type="text"
                      placeholder="e.g. Clean Architecture, ASP.NET Core, DevOps"
                      value={customCategoryName}
                      onChange={(e) => setCustomCategoryName(e.target.value)}
                      className="w-full rounded-xl border border-orange-600/50 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-500 focus:border-orange-600 focus:outline-none"
                    />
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
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                    >
                      <option value="">Select Category (Optional)</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                      <option value="__new__" className="text-orange-700 font-semibold">
                        + Type New Category...
                      </option>
                    </select>
                  )}
                </div>
              </div>

              {/* Short Excerpt */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 font-mono">
                  Short Excerpt (Lead Summary for Cards)
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Brief summary of the article that appears on blog cards..."
                  value={editingPost.excerpt || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-slate-900 placeholder-slate-600 focus:border-orange-600 focus:outline-none"
                />
              </div>

              {/* Cover Image Upload */}
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700 font-mono">Article Cover Image</span>
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-stone-100 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-stone-200 cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-orange-700" />
                    {uploadingImage ? "Uploading..." : "Upload Image"}
                    <input type="file" accept="image/*" disabled={mediaBusy} onChange={(e) => handleUploadImage(e, true)} className="hidden" />
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="Image URL (e.g. https://... or click Upload above)"
                  value={editingPost.featuredImageUrl || ""}
                  disabled={mediaBusy}
                  onChange={(e) => setEditingPost({ ...editingPost, featuredImageUrl: e.target.value, featuredImagePublicId: "" })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-slate-900 font-mono placeholder-slate-600"
                />
                {editingPost.featuredImageUrl && <button type="button" disabled={mediaBusy} onClick={handleRemoveImage} className="inline-flex items-center gap-1 text-xs text-rose-700 hover:text-rose-900 disabled:opacity-50"><X size={13} /> Remove cover image</button>}
                <p className="text-xs text-stone-500">Removal takes effect immediately.</p>
                {mediaNotice && <p role="status" className="text-xs text-orange-700">{mediaNotice}</p>}
              </div>

              {/* RICH MARKDOWN EDITOR & LIVE PREVIEW CONTAINER */}
              <div className="rounded-2xl border border-stone-200 bg-stone-50 overflow-hidden">
                {/* Editor Header: Tabs & Formatting Toolbar */}
                <div className="flex flex-wrap items-center justify-between border-b border-stone-200 bg-white p-2.5 gap-2">
                  {/* Write vs Preview Tabs */}
                  <div className="flex items-center gap-1 bg-stone-50 p-1 rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => setEditorTab("write")}
                      className={`px-3 py-1 text-sm font-mono rounded-lg font-semibold transition cursor-pointer ${
                        editorTab === "write" ? "bg-orange-600 text-slate-950" : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      Markdown Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("preview")}
                      className={`px-3 py-1 text-sm font-mono rounded-lg font-semibold transition flex items-center gap-1 cursor-pointer ${
                        editorTab === "preview" ? "bg-orange-600 text-slate-950" : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Live Preview</span>
                    </button>
                  </div>

                  {/* Formatting Quick Action Buttons */}
                  {editorTab === "write" && (
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => insertMarkdown("## ", "\n", "Heading 2")}
                        title="Heading 2 (##)"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition text-sm font-mono font-bold"
                      >
                        <Heading2 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("### ", "\n", "Heading 3")}
                        title="Heading 3 (###)"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition text-sm font-mono font-bold"
                      >
                        <Heading3 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("**", "**", "bold text")}
                        title="Bold (**text**)"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition"
                      >
                        <Bold className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("*", "*", "italic text")}
                        title="Italic (*text*)"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition"
                      >
                        <Italic className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("```csharp\n", "\n```", '// Write C# / .NET code here\npublic void Sample() {\n    // Implementation\n}')}
                        title="C# Code Block"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 px-2 py-1 text-slate-700 hover:text-orange-700 border border-stone-300 transition text-sm font-mono font-semibold flex items-center gap-1"
                      >
                        <Code2 className="h-3.5 w-3.5 text-orange-700" />
                        <span>Code</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("- ", "\n", "Bullet point item")}
                        title="Bullet List (- item)"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition"
                      >
                        <List className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("1. ", "\n", "Numbered list item")}
                        title="Numbered List (1. item)"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition"
                      >
                        <ListOrdered className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("> [!TIP]\n> ", "\n", "Insert important tip or architectural best practice here.")}
                        title="Callout Box (> [!TIP])"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition"
                      >
                        <Quote className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("\n| Feature | Description | Status |\n|---|---|---|\n| Clean Architecture | Decoupled domain models | Active |\n| PostgreSQL Indexing | High throughput queries | Active |\n")}
                        title="Table Template"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition"
                      >
                        <TableIcon className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("\n---\n")}
                        title="Horizontal Divider (---)"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertMarkdown("[", "](https://example.com)", "Link Title")}
                        title="Link [title](url)"
                        className="rounded-lg bg-stone-100 hover:bg-stone-200 p-1.5 text-slate-700 hover:text-orange-700 border border-stone-300 transition"
                      >
                        <LinkIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Editor or Live Preview Area */}
                {editorTab === "write" ? (
                  <textarea
                    ref={textareaRef}
                    rows={12}
                    required
                    placeholder="Write article content in Markdown format..."
                    value={editingPost.content || ""}
                    onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                    className="w-full bg-stone-50 p-4 text-sm sm:text-sm text-slate-700 focus:outline-none font-mono leading-relaxed resize-y border-none"
                  />
                ) : (
                  <div className="p-6 sm:p-8 bg-white min-h-[300px] max-h-[500px] overflow-y-auto">
                    {editingPost.content ? (
                      <MarkdownRenderer content={editingPost.content} />
                    ) : (
                      <p className="text-sm text-slate-500 italic">No content to preview yet.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 font-mono">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Clean Architecture, .NET Core, C#, EF Core, System Design"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                />
              </div>

              {/* Save / Cancel Bar */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)} disabled={mediaBusy}
                  className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-mono font-semibold text-slate-700 hover:text-slate-900 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={mediaBusy}
                  className="rounded-xl bg-gradient-to-r from-orange-100 to-orange-100 px-6 py-2.5 text-sm font-mono font-bold text-slate-950 shadow-lg shadow-none hover:from-orange-200 hover:to-orange-200 transition flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin text-slate-950" />}
                  <span>{saving ? "Publishing..." : "Save & Publish Article"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
