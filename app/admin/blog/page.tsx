"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, ImagePlus, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError, uploadImage } from "@/lib/api/client";
import { useConfirm } from "@/components/admin/ConfirmProvider";
import ImageUploadField from "@/components/admin/ImageUploadField";

interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  category: string;
  color: string;
  image: string;
}

const EMPTY: BlogPost = {
  slug: "",
  title: "",
  excerpt: "",
  content: "",
  date: new Date().toISOString().slice(0, 10),
  category: "",
  color: "bg-gray-100",
  image: "",
};

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<BlogPost | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const confirm = useConfirm();

  async function load() {
    const data = await apiFetch<{ posts: BlogPost[] }>("/api/blog");
    setPosts(data.posts);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount */
    load();
  }, []);

  function startEdit(post: BlogPost) {
    setEditingSlug(post.slug);
    setCreating(false);
    setForm({ ...post, date: post.date.slice(0, 10) });
    setSaved(false);
    setError(null);
    setPreview(false);
  }

  function startCreate() {
    setEditingSlug(null);
    setCreating(true);
    setForm({ ...EMPTY });
    setSaved(false);
    setError(null);
    setPreview(false);
  }

  async function handleSave() {
    if (!form) return;
    setError(null);
    try {
      if (creating) {
        await apiFetch("/api/blog", { method: "POST", body: JSON.stringify({ ...form, slug: slugify(form.slug) }) });
        setCreating(false);
        setEditingSlug(slugify(form.slug));
      } else if (editingSlug) {
        await apiFetch(`/api/blog/${editingSlug}`, {
          method: "PUT",
          body: JSON.stringify({
            title: form.title,
            excerpt: form.excerpt,
            content: form.content,
            date: form.date,
            category: form.category,
            color: form.color,
            image: form.image,
          }),
        });
      }
      setSaved(true);
      load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save this post.");
    }
  }

  async function handleDelete(slug: string) {
    const ok = await confirm({ title: "Delete post?", message: "This can't be undone.", danger: true });
    if (!ok) return;
    await apiFetch(`/api/blog/${slug}`, { method: "DELETE" });
    if (editingSlug === slug) {
      setEditingSlug(null);
      setForm(null);
    }
    load();
  }

  async function handleInsertImage(file: File) {
    setUploadingImage(true);
    setError(null);
    try {
      const { url } = await uploadImage(file);
      const tag = `<img src="${url}" alt="">`;
      const el = contentRef.current;
      if (form && el) {
        const pos = el.selectionStart ?? form.content.length;
        const next = form.content.slice(0, pos) + tag + form.content.slice(pos);
        setForm({ ...form, content: next });
      } else if (form) {
        setForm({ ...form, content: form.content + tag });
      }
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-medium text-gray-800">Blog</h1>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-1.5 bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} strokeWidth={2} />
          New Post
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm p-2 lg:col-span-1 h-fit">
          {posts.map((p) => (
            <div
              key={p.slug}
              className={`flex items-center justify-between rounded-xl text-sm transition-colors ${editingSlug === p.slug ? "bg-blue-50" : "hover:bg-gray-50"}`}
            >
              <button
                type="button"
                onClick={() => startEdit(p)}
                className={`flex-1 text-left px-4 py-2.5 truncate ${editingSlug === p.slug ? "text-[#1b5cb8] font-medium" : "text-gray-600"}`}
              >
                {p.title || "(untitled)"}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p.slug)}
                aria-label={`Delete ${p.title}`}
                className="text-gray-400 hover:text-red-500 shrink-0 px-3"
              >
                <Trash2 size={15} strokeWidth={1.75} />
              </button>
            </div>
          ))}
          {posts.length === 0 && <p className="text-sm text-gray-400 px-4 py-3">No posts yet.</p>}
        </div>

        <div className="lg:col-span-2">
          {form ? (
            <div className="bg-white rounded-2xl shadow-sm p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col text-sm font-medium text-gray-700">
                  Title
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col text-sm font-medium text-gray-700">
                  Slug (URL)
                  <input
                    disabled={!creating}
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className={`${inputClass} ${!creating ? "opacity-60" : ""}`}
                  />
                </label>
                <label className="flex flex-col text-sm font-medium text-gray-700">
                  Category
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col text-sm font-medium text-gray-700">
                  Date
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="flex flex-col text-sm font-medium text-gray-700">
                Excerpt
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className={`${inputClass} resize-none`}
                />
              </label>

              <ImageUploadField
                label="Cover Image"
                value={form.image}
                onChange={(image) => setForm({ ...form, image })}
              />

              <label className="flex flex-col text-sm font-medium text-gray-700">
                Cover Background Color
                <input
                  placeholder="e.g. bg-[#d5e2f2]"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className={inputClass}
                />
                <p className="text-xs text-gray-400 mt-1">
                  Shows behind the cover image while it loads. A Tailwind class like{" "}
                  <code className="text-[10px]">bg-[#d5e2f2]</code>.
                </p>
              </label>

              <div className="flex flex-col text-sm font-medium text-gray-700">
                <div className="flex items-center justify-between mb-1.5">
                  <span>Content (HTML — script/style tags are stripped on save)</span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6] cursor-pointer">
                      {uploadingImage ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <ImagePlus size={14} strokeWidth={2} />
                      )}
                      Insert Image
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                        className="hidden"
                        disabled={uploadingImage}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleInsertImage(file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPreview((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-700"
                    >
                      {preview ? <Pencil size={14} strokeWidth={2} /> : <Eye size={14} strokeWidth={2} />}
                      {preview ? "Edit" : "Preview"}
                    </button>
                  </div>
                </div>
                {preview ? (
                  <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 min-h-60">
                    <p className="text-[10px] text-gray-400 mb-3 uppercase tracking-wide">
                      Preview — sanitized on save, so scripts/styles here won&apos;t survive
                    </p>
                    <div className="cms-content" dangerouslySetInnerHTML={{ __html: form.content }} />
                  </div>
                ) : (
                  <textarea
                    ref={contentRef}
                    rows={12}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className={`${inputClass} resize-y font-mono text-xs`}
                  />
                )}
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}
              {saved && <p className="text-[#10b981] text-sm">Saved.</p>}
              <button
                type="button"
                onClick={handleSave}
                className="self-start bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-6 py-2.5 rounded-full transition-colors"
              >
                {creating ? "Create Post" : "Save Changes"}
              </button>
            </div>
          ) : (
            <p className="text-gray-400 text-sm">Select a post to edit, or create a new one.</p>
          )}
        </div>
      </div>
    </div>
  );
}
