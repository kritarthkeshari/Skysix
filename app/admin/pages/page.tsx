"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, ImagePlus, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError, uploadImage } from "@/lib/api/client";
import { useConfirm } from "@/components/admin/ConfirmProvider";
import Pagination from "@/components/admin/Pagination";

interface CmsPage {
  slug: string;
  title: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
}

interface Faq {
  id: string;
  question: string;
  answer: string;
  order: number;
  status: string;
}

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

function PagesEditor() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<CmsPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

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

  async function load() {
    const data = await apiFetch<{ pages: CmsPage[] }>("/api/pages");
    setPages(data.pages);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount */
    load();
  }, []);

  function startEdit(page: CmsPage) {
    setEditingSlug(page.slug);
    setForm(page);
    setSaved(false);
    setError(null);
    setPreview(false);
  }

  async function handleSave() {
    if (!form) return;
    setError(null);
    try {
      await apiFetch(`/api/pages/${form.slug}`, {
        method: "PUT",
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
        }),
      });
      setSaved(true);
      load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save this page.");
    }
  }

  return (
    <div>
      <h2 className="text-lg font-medium text-gray-800 mb-4">Pages</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm p-2 lg:col-span-1 h-fit">
          {pages.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => startEdit(p)}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-colors ${editingSlug === p.slug ? "bg-blue-50 text-[#1b5cb8] font-medium" : "text-gray-600 hover:bg-gray-50"}`}
            >
              {p.title} <span className="text-gray-400 text-xs">/{p.slug}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2">
          {form ? (
            <div className="bg-white rounded-2xl shadow-sm p-6 flex flex-col gap-4">
              <label className="flex flex-col text-sm font-medium text-gray-700">
                Title
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={inputClass}
                />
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
                    rows={10}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className={`${inputClass} resize-y font-mono text-xs`}
                  />
                )}
              </div>
              <label className="flex flex-col text-sm font-medium text-gray-700">
                SEO Title
                <input
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col text-sm font-medium text-gray-700">
                SEO Description
                <input
                  value={form.seoDescription}
                  onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                  className={inputClass}
                />
              </label>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              {saved && <p className="text-[#10b981] text-sm">Saved.</p>}
              <button
                type="button"
                onClick={handleSave}
                className="self-start bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-6 py-2.5 rounded-full transition-colors"
              >
                Save Page
              </button>
            </div>
          ) : (
            <p className="text-gray-400 text-sm">Select a page to edit.</p>
          )}
        </div>
      </div>
    </div>
  );
}

const FAQ_PAGE_SIZE = 20;

function FaqEditor() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ question: "", answer: "", order: 0 });
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const confirm = useConfirm();

  async function load() {
    const data = await apiFetch<{ faqs: Faq[]; total: number }>(
      `/api/faqs?admin=true&search=${encodeURIComponent(search)}&page=${page}&pageSize=${FAQ_PAGE_SIZE}`
    );
    setFaqs(data.faqs);
    setTotal(data.total);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount */
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load reads search/page from closure
  }, [search, page]);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- reset to page 1 on search change */
    setPage(1);
  }, [search]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch("/api/faqs", { method: "POST", body: JSON.stringify(form) });
      setForm({ question: "", answer: "", order: 0 });
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't create this FAQ.");
    }
  }

  async function toggleStatus(faq: Faq) {
    await apiFetch(`/api/faqs/${faq.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: faq.status === "active" ? "inactive" : "active" }),
    });
    load();
  }

  async function remove(id: string) {
    if (!(await confirm({ title: "Delete FAQ", message: "Delete this FAQ? This can't be undone.", danger: true })))
      return;
    await apiFetch(`/api/faqs/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium text-gray-800">FAQs</h2>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} strokeWidth={2} />
          Add FAQ
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm mb-6 flex flex-col gap-4 max-w-2xl">
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Question
            <input
              required
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Answer
            <textarea
              required
              rows={3}
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
              className={`${inputClass} resize-none`}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Order
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className={`${inputClass} w-24`}
            />
          </label>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            className="self-start bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-6 py-2.5 rounded-full transition-colors"
          >
            Create FAQ
          </button>
        </form>
      )}

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search FAQs"
          className="w-full bg-white border border-gray-100 rounded-full pl-10 pr-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm divide-y divide-gray-50">
        {faqs.map((f) => (
          <div key={f.id} className="flex items-center justify-between gap-4 px-6 py-4">
            <div>
              <p className="text-sm font-medium text-gray-800">{f.question}</p>
              <p className="text-xs text-gray-400 mt-0.5">{f.answer}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => toggleStatus(f)}
                className={`text-xs font-medium px-2.5 py-1 rounded-full ${f.status === "active" ? "text-[#10b981] bg-green-50" : "text-gray-400 bg-gray-100"}`}
              >
                {f.status}
              </button>
              <button
                type="button"
                onClick={() => remove(f.id)}
                aria-label="Delete FAQ"
                className="text-gray-400 hover:text-red-500"
              >
                <Trash2 size={16} strokeWidth={1.75} />
              </button>
            </div>
          </div>
        ))}
        {faqs.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No FAQs yet.</p>}
      </div>
      <Pagination page={page} pageSize={FAQ_PAGE_SIZE} total={total} onPageChange={setPage} />
    </div>
  );
}

export default function AdminPagesPage() {
  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">CMS: Pages &amp; FAQs</h1>
      <PagesEditor />
      <FaqEditor />
    </div>
  );
}
