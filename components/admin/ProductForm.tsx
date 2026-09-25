"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Eye, Plus, Star, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { Product, ProductCategory } from "@/types/product";
import Modal from "@/components/admin/Modal";
import ImageUploadField from "@/components/admin/ImageUploadField";
import ProductDetailView from "@/components/product/ProductDetailView";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

const CATEGORIES: ProductCategory[] = ["Headphones", "Earbuds", "Accessories"];

export interface AdminProductFormValues {
  name: string;
  slug: string;
  sku: string;
  category: ProductCategory;
  subCategory: string;
  brand: string;
  shortDescription: string;
  description: string;
  price: number;
  originalPrice?: number;
  tax: number;
  stock: number;
  status: "active" | "inactive";
  images: { color: string; alt: string; src?: string }[];
  variants: { name: string; options: { label: string; value: string; priceDelta?: number; image?: string }[] }[];
  specs: { label: string; value: string }[];
  highlightImages: string[];
  warranty: string;
  warrantyMonths: number;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

type AdminProduct = Product & {
  sku?: string;
  brand?: string;
  tax?: number;
  status?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
};

function toFormValues(p?: AdminProduct): AdminProductFormValues {
  return {
    name: p?.name ?? "",
    slug: p?.slug ?? "",
    sku: p?.sku ?? "",
    category: p?.category ?? "Headphones",
    subCategory: p?.subCategory ?? "",
    brand: p?.brand ?? "Skyxis",
    shortDescription: p?.shortDescription ?? "",
    description: p?.description ?? "",
    price: p?.price ?? 0,
    originalPrice: p?.originalPrice,
    tax: p?.tax ?? 0,
    stock: p?.stock ?? 0,
    status: (p?.status as "active" | "inactive") ?? "active",
    images: p?.images?.map((i) => ({ color: i.color, alt: i.alt, src: i.src })) ?? [{ color: "bg-gray-100", alt: "" }],
    variants: p?.variants?.map((g) => ({ name: g.name, options: [...g.options] })) ?? [],
    specs: p?.specs ?? [],
    highlightImages: p?.highlightImages ?? [],
    warranty: p?.warranty ?? "",
    warrantyMonths: p?.warrantyMonths ?? 0,
    seoTitle: p?.seoTitle ?? "",
    seoDescription: p?.seoDescription ?? "",
    seoKeywords: p?.seoKeywords ?? "",
  };
}

export default function ProductForm({ initial, mode }: { initial?: AdminProduct; mode: "create" | "edit" }) {
  const router = useRouter();
  const [form, setForm] = useState<AdminProductFormValues>(toFormValues(initial));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const previewProduct: Product = useMemo(
    () => ({
      id: form.slug || "preview",
      slug: form.slug || "preview",
      sku: form.sku,
      name: form.name || "Untitled product",
      description: form.description,
      shortDescription: form.shortDescription,
      price: form.price,
      originalPrice: form.originalPrice,
      tax: form.tax,
      category: form.category,
      subCategory: form.subCategory || undefined,
      brand: form.brand,
      stock: form.stock,
      badge: initial?.badge,
      rating: initial?.rating ?? 0,
      reviewCount: initial?.reviewCount ?? 0,
      popularity: initial?.popularity ?? 0,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
      images: form.images,
      variants: form.variants,
      specs: form.specs,
      highlightImages: form.highlightImages,
      modelPath: initial?.modelPath,
      deliveryEstimate: initial?.deliveryEstimate ?? "3-5 business days",
      warranty: form.warranty || undefined,
      warrantyMonths: form.warrantyMonths,
      seoTitle: form.seoTitle || undefined,
      seoDescription: form.seoDescription || undefined,
      seoKeywords: form.seoKeywords || undefined,
    }),
    [form, initial]
  );

  function update<K extends keyof AdminProductFormValues>(key: K, value: AdminProductFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        ...form,
        deliveryEstimate: initial?.deliveryEstimate ?? "3-5 business days",
      };
      if (mode === "create") {
        await apiFetch("/api/products", { method: "POST", body: JSON.stringify(payload) });
      } else {
        await apiFetch(`/api/products/${initial!.slug}`, { method: "PUT", body: JSON.stringify(payload) });
      }
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save this product.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 md:p-8 shadow-sm flex flex-col gap-5 max-w-3xl mx-auto"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Product Name
          <input required value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Slug (URL)
          <input
            required
            disabled={mode === "edit"}
            value={form.slug}
            onChange={(e) => update("slug", e.target.value)}
            className={`${inputClass} ${mode === "edit" ? "opacity-60" : ""}`}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          SKU
          <input required value={form.sku} onChange={(e) => update("sku", e.target.value)} className={inputClass} />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Brand
          <input value={form.brand} onChange={(e) => update("brand", e.target.value)} className={inputClass} />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Category
          <select
            value={form.category}
            onChange={(e) => update("category", e.target.value as ProductCategory)}
            className={inputClass}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Sub-category
          <input
            value={form.subCategory}
            onChange={(e) => update("subCategory", e.target.value)}
            placeholder="e.g. On-Ear, In-Ear, Chargers"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Status
          <select
            value={form.status}
            onChange={(e) => update("status", e.target.value as "active" | "inactive")}
            className={inputClass}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Price (₹)
          <input
            required
            type="number"
            min={0}
            step="0.01"
            value={form.price}
            onChange={(e) => update("price", Number(e.target.value))}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Original Price (₹, optional)
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.originalPrice ?? ""}
            onChange={(e) => update("originalPrice", e.target.value ? Number(e.target.value) : undefined)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Stock
          <input
            required
            type="number"
            min={0}
            value={form.stock}
            onChange={(e) => update("stock", Number(e.target.value))}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Tax Rate (%, overrides store default when set)
          <input
            type="number"
            min={0}
            max={100}
            step="0.01"
            value={form.tax}
            onChange={(e) => update("tax", Number(e.target.value))}
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex flex-col text-sm font-medium text-gray-700">
        Short Description
        <input
          required
          value={form.shortDescription}
          onChange={(e) => update("shortDescription", e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="flex flex-col text-sm font-medium text-gray-700">
        Full Description
        <textarea
          required
          rows={4}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          className={`${inputClass} resize-none`}
        />
      </label>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Product Images</span>
          <button
            type="button"
            onClick={() => update("images", [...form.images, { color: "bg-gray-100", alt: "" }])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
          >
            <Plus size={14} strokeWidth={2} />
            Add Image
          </button>
        </div>
        <p className="text-xs text-gray-400 mb-3">
          The first image is the product&apos;s cover photo shown in listings. Reorder with the arrows to change it.
        </p>
        <div className="flex flex-col gap-3">
          {form.images.map((img, i) => (
            <div key={i} className="flex gap-3 items-start bg-gray-50/60 border border-gray-100 rounded-xl p-3">
              <div className="flex flex-col items-center gap-1 shrink-0 mt-7">
                {i === 0 ? (
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-medium text-[#f59e0b]"
                    title="Cover image"
                  >
                    <Star size={12} strokeWidth={2} fill="currentColor" />
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...form.images];
                      const [moved] = next.splice(i, 1);
                      next.unshift(moved);
                      update("images", next);
                    }}
                    className="text-[10px] font-medium text-gray-400 hover:text-[#1b5cb8]"
                  >
                    Make cover
                  </button>
                )}
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => {
                      const next = [...form.images];
                      [next[i - 1], next[i]] = [next[i], next[i - 1]];
                      update("images", next);
                    }}
                    aria-label="Move image up"
                    className="text-gray-400 hover:text-[#1b5cb8] disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronUp size={16} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    disabled={i === form.images.length - 1}
                    onClick={() => {
                      const next = [...form.images];
                      [next[i], next[i + 1]] = [next[i + 1], next[i]];
                      update("images", next);
                    }}
                    aria-label="Move image down"
                    className="text-gray-400 hover:text-[#1b5cb8] disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronDown size={16} strokeWidth={1.75} />
                  </button>
                </div>
              </div>
              <ImageUploadField
                label={`Image ${i + 1}`}
                value={img.src ?? ""}
                onChange={(url) => {
                  const next = [...form.images];
                  next[i] = { ...next[i], src: url };
                  update("images", next);
                }}
              />
              <label className="flex flex-1 flex-col text-sm font-medium text-gray-700">
                Alt text
                <input
                  placeholder="Alt text"
                  value={img.alt}
                  onChange={(e) => {
                    const next = [...form.images];
                    next[i] = { ...next[i], alt: e.target.value };
                    update("images", next);
                  }}
                  className={`${inputClass} bg-white`}
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  update(
                    "images",
                    form.images.filter((_, idx) => idx !== i)
                  )
                }
                aria-label="Remove image"
                className="text-gray-400 hover:text-red-500 shrink-0 mt-7"
              >
                <Trash2 size={16} strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Variants</span>
          <button
            type="button"
            onClick={() => update("variants", [...form.variants, { name: "", options: [] }])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
          >
            <Plus size={14} strokeWidth={2} />
            Add Variant Group
          </button>
        </div>
        <p className="text-xs text-gray-400 mb-2">
          e.g. Color or Size. Each option can carry its own photo, shown on the product page when selected.
        </p>
        <div className="flex flex-col gap-4">
          {form.variants.map((group, gi) => (
            <div key={gi} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3 flex flex-col gap-2">
              <div className="flex gap-2 items-center">
                <input
                  placeholder="Group name, e.g. Color"
                  value={group.name}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[gi] = { ...next[gi], name: e.target.value };
                    update("variants", next);
                  }}
                  className={`${inputClass} mt-0 flex-1 bg-white`}
                />
                <button
                  type="button"
                  onClick={() =>
                    update(
                      "variants",
                      form.variants.filter((_, idx) => idx !== gi)
                    )
                  }
                  aria-label="Remove variant group"
                  className="text-gray-400 hover:text-red-500 shrink-0"
                >
                  <Trash2 size={16} strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex flex-col gap-2 pl-1">
                {group.options.map((option, oi) => (
                  <div key={oi} className="flex gap-2 items-center flex-wrap">
                    <input
                      placeholder="Label, e.g. Midnight Blue"
                      value={option.label}
                      onChange={(e) => {
                        const next = [...form.variants];
                        const options = [...next[gi].options];
                        options[oi] = { ...options[oi], label: e.target.value };
                        next[gi] = { ...next[gi], options };
                        update("variants", next);
                      }}
                      className={`${inputClass} mt-0 flex-1 min-w-32 bg-white`}
                    />
                    <input
                      placeholder="Value, e.g. midnight-blue"
                      value={option.value}
                      onChange={(e) => {
                        const next = [...form.variants];
                        const options = [...next[gi].options];
                        options[oi] = { ...options[oi], value: e.target.value };
                        next[gi] = { ...next[gi], options };
                        update("variants", next);
                      }}
                      className={`${inputClass} mt-0 flex-1 min-w-32 bg-white`}
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="+Price"
                      value={option.priceDelta ?? ""}
                      onChange={(e) => {
                        const next = [...form.variants];
                        const options = [...next[gi].options];
                        options[oi] = {
                          ...options[oi],
                          priceDelta: e.target.value ? Number(e.target.value) : undefined,
                        };
                        next[gi] = { ...next[gi], options };
                        update("variants", next);
                      }}
                      className={`${inputClass} mt-0 w-24 bg-white`}
                    />
                    <ImageUploadField
                      label="Image"
                      value={option.image ?? ""}
                      onChange={(url) => {
                        const next = [...form.variants];
                        const options = [...next[gi].options];
                        options[oi] = { ...options[oi], image: url };
                        next[gi] = { ...next[gi], options };
                        update("variants", next);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...form.variants];
                        next[gi] = { ...next[gi], options: group.options.filter((_, idx) => idx !== oi) };
                        update("variants", next);
                      }}
                      aria-label="Remove option"
                      className="text-gray-400 hover:text-red-500 shrink-0"
                    >
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const next = [...form.variants];
                    next[gi] = { ...next[gi], options: [...group.options, { label: "", value: "" }] };
                    update("variants", next);
                  }}
                  className="self-start inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
                >
                  <Plus size={14} strokeWidth={2} />
                  Add Option
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Specifications</span>
          <button
            type="button"
            onClick={() => update("specs", [...form.specs, { label: "", value: "" }])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
          >
            <Plus size={14} strokeWidth={2} />
            Add Spec
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {form.specs.map((spec, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                placeholder="Label"
                value={spec.label}
                onChange={(e) => {
                  const next = [...form.specs];
                  next[i] = { ...next[i], label: e.target.value };
                  update("specs", next);
                }}
                className={`${inputClass} mt-0 flex-1`}
              />
              <input
                placeholder="Value"
                value={spec.value}
                onChange={(e) => {
                  const next = [...form.specs];
                  next[i] = { ...next[i], value: e.target.value };
                  update("specs", next);
                }}
                className={`${inputClass} mt-0 flex-1`}
              />
              <button
                type="button"
                onClick={() =>
                  update(
                    "specs",
                    form.specs.filter((_, idx) => idx !== i)
                  )
                }
                aria-label="Remove spec"
                className="text-gray-400 hover:text-red-500 shrink-0"
              >
                <Trash2 size={16} strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Quick Product Highlights</span>
          <button
            type="button"
            onClick={() => update("highlightImages", [...form.highlightImages, ""])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
          >
            <Plus size={14} strokeWidth={2} />
            Add Image
          </button>
        </div>
        <p className="text-xs text-gray-400 mb-2">
          Full-width banners shown stacked on the product page, in order. Add as many as you like.
        </p>
        <div className="flex flex-col gap-3">
          {form.highlightImages.map((src, i) => (
            <div key={i} className="flex gap-3 items-start bg-gray-50/60 border border-gray-100 rounded-xl p-3">
              <ImageUploadField
                label={`Highlight ${i + 1}`}
                value={src}
                onChange={(url) => {
                  const next = [...form.highlightImages];
                  next[i] = url;
                  update("highlightImages", next);
                }}
              />
              <button
                type="button"
                onClick={() =>
                  update(
                    "highlightImages",
                    form.highlightImages.filter((_, idx) => idx !== i)
                  )
                }
                aria-label="Remove highlight image"
                className="text-gray-400 hover:text-red-500 shrink-0 mt-7"
              >
                <Trash2 size={16} strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="flex flex-col text-sm font-medium text-gray-700 sm:col-span-2">
          Warranty
          <input
            placeholder="e.g. 1 Year Manufacturer Warranty"
            value={form.warranty}
            onChange={(e) => update("warranty", e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Warranty Period (months)
          <input
            type="number"
            min={0}
            max={120}
            step={1}
            value={form.warrantyMonths}
            onChange={(e) => update("warrantyMonths", Math.max(0, Math.floor(Number(e.target.value) || 0)))}
            className={inputClass}
          />
          <span className="text-xs font-normal text-gray-400 mt-1">0 = no warranty claims</span>
        </label>
      </div>

      <div>
        <span className="block text-sm font-medium text-gray-700 mb-2">SEO</span>
        <div className="flex flex-col gap-3">
          <input
            placeholder="SEO title (defaults to product name)"
            value={form.seoTitle}
            onChange={(e) => update("seoTitle", e.target.value)}
            className={`${inputClass} mt-0`}
          />
          <input
            placeholder="SEO description (defaults to short description)"
            value={form.seoDescription}
            onChange={(e) => update("seoDescription", e.target.value)}
            className={`${inputClass} mt-0`}
          />
          <input
            placeholder="SEO keywords, comma separated"
            value={form.seoKeywords}
            onChange={(e) => update("seoKeywords", e.target.value)}
            className={`${inputClass} mt-0`}
          />
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-8 py-3 rounded-full transition-colors"
        >
          {submitting ? "Saving..." : mode === "create" ? "Create Product" : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => setShowPreview(true)}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 font-medium px-8 py-3 rounded-full border border-gray-200 hover:border-gray-300 transition-colors"
        >
          <Eye size={16} strokeWidth={1.75} />
          Preview
        </button>
        <Link
          href="/admin/products"
          className="text-gray-500 hover:text-gray-700 font-medium px-8 py-3 rounded-full transition-colors"
        >
          Cancel
        </Link>
      </div>

      {showPreview && (
        <Modal title="Product Page Preview" onClose={() => setShowPreview(false)} maxWidth="max-w-5xl">
          <ProductDetailView product={previewProduct} preview />
        </Modal>
      )}
    </form>
  );
}
