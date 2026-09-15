"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import ImageUploadField from "@/components/admin/ImageUploadField";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

const ICON_OPTIONS = ["shield", "sparkles", "leaf", "users", "award", "heart", "zap", "globe"] as const;

interface StoryBlock {
  image: string;
  alt: string;
  heading: string;
  text: string;
}

interface Value {
  icon: (typeof ICON_OPTIONS)[number];
  title: string;
  description: string;
}

interface AboutContent {
  missionHeading: string;
  storyBlocks: StoryBlock[];
  values: Value[];
}

export default function AdminAboutPage() {
  const [form, setForm] = useState<AboutContent | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ content: AboutContent }>("/api/admin/about").then((data) => setForm(data.content));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSubmitting(true);
    setSaved(false);
    setError(null);
    try {
      await apiFetch("/api/admin/about", { method: "PUT", body: JSON.stringify(form) });
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save the About page.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!form) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-1">About Page</h1>
      <p className="text-sm text-gray-400 mb-6">
        The hero title/intro come from Admin &gt; CMS Pages &gt; about. This page controls the mission statement, image
        gallery, and values grid.
      </p>

      <form onSubmit={handleSubmit} className="max-w-3xl flex flex-col gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">Mission Statement</h2>
          <textarea
            required
            rows={3}
            value={form.missionHeading}
            onChange={(e) => setForm({ ...form, missionHeading: e.target.value })}
            className={`${inputClass} resize-none`}
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-semibold text-gray-800">Story Blocks</h2>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  storyBlocks: [...form.storyBlocks, { image: "", alt: "", heading: "", text: "" }],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
            >
              <Plus size={14} strokeWidth={2} />
              Add Block
            </button>
          </div>
          <p className="text-xs text-gray-400 mb-4">
            Each block renders as an image + heading + text row, alternating sides down the page.
          </p>
          <div className="flex flex-col gap-3">
            {form.storyBlocks.map((block, i) => (
              <div key={i} className="flex gap-3 items-start bg-gray-50/60 border border-gray-100 rounded-xl p-3">
                <div className="flex flex-col gap-1 shrink-0 mt-7">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => {
                      const next = [...form.storyBlocks];
                      [next[i - 1], next[i]] = [next[i], next[i - 1]];
                      setForm({ ...form, storyBlocks: next });
                    }}
                    aria-label="Move block up"
                    className="text-gray-400 hover:text-[#1b5cb8] disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronUp size={16} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    disabled={i === form.storyBlocks.length - 1}
                    onClick={() => {
                      const next = [...form.storyBlocks];
                      [next[i], next[i + 1]] = [next[i + 1], next[i]];
                      setForm({ ...form, storyBlocks: next });
                    }}
                    aria-label="Move block down"
                    className="text-gray-400 hover:text-[#1b5cb8] disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronDown size={16} strokeWidth={1.75} />
                  </button>
                </div>
                <ImageUploadField
                  label={`Image ${i + 1}`}
                  value={block.image}
                  onChange={(image) => {
                    const next = [...form.storyBlocks];
                    next[i] = { ...next[i], image };
                    setForm({ ...form, storyBlocks: next });
                  }}
                />
                <div className="flex flex-1 flex-col gap-2">
                  <label className="flex flex-col text-sm font-medium text-gray-700">
                    Alt text
                    <input
                      placeholder="Describe the image"
                      value={block.alt}
                      onChange={(e) => {
                        const next = [...form.storyBlocks];
                        next[i] = { ...next[i], alt: e.target.value };
                        setForm({ ...form, storyBlocks: next });
                      }}
                      className={`${inputClass} bg-white`}
                    />
                  </label>
                  <label className="flex flex-col text-sm font-medium text-gray-700">
                    Heading
                    <input
                      placeholder="Heading"
                      value={block.heading}
                      onChange={(e) => {
                        const next = [...form.storyBlocks];
                        next[i] = { ...next[i], heading: e.target.value };
                        setForm({ ...form, storyBlocks: next });
                      }}
                      className={`${inputClass} bg-white`}
                    />
                  </label>
                  <label className="flex flex-col text-sm font-medium text-gray-700">
                    Text
                    <textarea
                      placeholder="Body text"
                      rows={2}
                      value={block.text}
                      onChange={(e) => {
                        const next = [...form.storyBlocks];
                        next[i] = { ...next[i], text: e.target.value };
                        setForm({ ...form, storyBlocks: next });
                      }}
                      className={`${inputClass} bg-white resize-none`}
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, storyBlocks: form.storyBlocks.filter((_, idx) => idx !== i) })}
                  aria-label="Remove block"
                  className="text-gray-400 hover:text-red-500 shrink-0 mt-7"
                >
                  <Trash2 size={16} strokeWidth={1.75} />
                </button>
              </div>
            ))}
            {form.storyBlocks.length === 0 && (
              <p className="text-xs text-gray-400">No blocks — this section will be hidden.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-semibold text-gray-800">Values Grid</h2>
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, values: [...form.values, { icon: "sparkles", title: "", description: "" }] })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
            >
              <Plus size={14} strokeWidth={2} />
              Add Value
            </button>
          </div>
          <div className="flex flex-col gap-3 mt-3">
            {form.values.map((value, i) => (
              <div key={i} className="bg-gray-50/60 border border-gray-100 rounded-xl p-3 flex flex-col gap-2">
                <div className="flex gap-2 items-center">
                  <select
                    value={value.icon}
                    onChange={(e) => {
                      const next = [...form.values];
                      next[i] = { ...next[i], icon: e.target.value as Value["icon"] };
                      setForm({ ...form, values: next });
                    }}
                    className={`${inputClass} mt-0 w-32 bg-white capitalize`}
                  >
                    {ICON_OPTIONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="Title"
                    value={value.title}
                    onChange={(e) => {
                      const next = [...form.values];
                      next[i] = { ...next[i], title: e.target.value };
                      setForm({ ...form, values: next });
                    }}
                    className={`${inputClass} mt-0 flex-1 bg-white`}
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, values: form.values.filter((_, idx) => idx !== i) })}
                    aria-label="Remove value"
                    className="text-gray-400 hover:text-red-500 shrink-0"
                  >
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </div>
                <textarea
                  placeholder="Description"
                  rows={2}
                  value={value.description}
                  onChange={(e) => {
                    const next = [...form.values];
                    next[i] = { ...next[i], description: e.target.value };
                    setForm({ ...form, values: next });
                  }}
                  className={`${inputClass} mt-0 bg-white resize-none`}
                />
              </div>
            ))}
            {form.values.length === 0 && <p className="text-xs text-gray-400">No values — grid will be hidden.</p>}
          </div>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {saved && <p className="text-[#10b981] text-sm">About page saved.</p>}

        <button
          type="submit"
          disabled={submitting}
          className="self-start bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-8 py-3 rounded-full transition-colors"
        >
          {submitting ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
