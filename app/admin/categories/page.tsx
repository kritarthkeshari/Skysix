"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";

interface Category {
  id: string;
  name: string;
  slug: string;
  parent: string | null;
  image?: string;
  status: string;
}

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

const EMPTY = { name: "", slug: "", parent: "", image: "", status: "active" as const };

/** Flattens the category tree into a display order — top-level categories followed
 * immediately by their children, indented, matching the Electronics > Mobile / Laptop
 * example in the PRD. */
function sortTree(categories: Category[]): (Category & { depth: number })[] {
  const byParent = new Map<string, Category[]>();
  for (const c of categories) {
    const key = c.parent ?? "root";
    byParent.set(key, [...(byParent.get(key) ?? []), c]);
  }
  const result: (Category & { depth: number })[] = [];
  function walk(parentKey: string, depth: number) {
    for (const c of byParent.get(parentKey) ?? []) {
      result.push({ ...c, depth });
      walk(c.id, depth + 1);
    }
  }
  walk("root", 0);
  return result;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const data = await apiFetch<{ categories: Category[] }>("/api/categories?admin=true");
    setCategories(data.categories);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount */
    load();
  }, []);

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      parent: cat.parent ?? "",
      image: cat.image ?? "",
      status: cat.status as "active",
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const payload = { ...form, parent: form.parent || null };
      if (editingId) {
        await apiFetch(`/api/categories/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await apiFetch("/api/categories", { method: "POST", body: JSON.stringify(payload) });
      }
      setForm(EMPTY);
      setEditingId(null);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save this category.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category? Sub-categories under it will need reassigning.")) return;
    await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
    load();
  }

  const tree = sortTree(categories);
  const parentOptions = categories.filter((c) => c.id !== editingId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-medium text-gray-800">Categories</h1>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY);
            setEditingId(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-2 bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} strokeWidth={2} />
          Add Category
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
        >
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Slug
            <input
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Parent Category
            <select
              value={form.parent}
              onChange={(e) => setForm({ ...form, parent: e.target.value })}
              className={inputClass}
            >
              <option value="">None (top-level)</option>
              {parentOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Image URL
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className={inputClass}
            />
          </label>
          <button
            type="submit"
            className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-6 py-2.5 rounded-full transition-colors"
          >
            {editingId ? "Update" : "Create"}
          </button>
          {error && <p className="text-red-500 text-sm md:col-span-5">{error}</p>}
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Slug</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tree.map((cat) => (
              <tr key={cat.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td
                  className="px-6 py-3 font-medium text-gray-800"
                  style={{ paddingLeft: `${1.5 + cat.depth * 1.5}rem` }}
                >
                  {cat.depth > 0 && <span className="text-gray-300 mr-1">└</span>}
                  {cat.name}
                </td>
                <td className="px-6 py-3 text-gray-500">{cat.slug}</td>
                <td className="px-6 py-3">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${cat.status === "active" ? "text-[#10b981] bg-green-50" : "text-gray-400 bg-gray-100"}`}
                  >
                    {cat.status}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      aria-label={`Edit ${cat.name}`}
                      className="text-gray-400 hover:text-[#1b5cb8]"
                    >
                      <Pencil size={16} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      aria-label={`Delete ${cat.name}`}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                  No categories yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
