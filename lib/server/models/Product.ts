import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const ProductImageSchema = new Schema(
  {
    color: { type: String, required: true, default: "bg-gray-100" },
    alt: { type: String, required: true },
    src: { type: String },
  },
  { _id: false }
);

const VariantOptionSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
    priceDelta: { type: Number },
  },
  { _id: false }
);

const VariantGroupSchema = new Schema(
  {
    name: { type: String, required: true },
    options: { type: [VariantOptionSchema], default: [] },
  },
  { _id: false }
);

const SpecSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const HighlightSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    media: { type: String, required: true },
    mediaType: { type: String, enum: ["image", "gif"], default: "image" },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    subCategory: { type: String },
    brand: { type: String, default: "Skyxis" },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    tax: { type: Number, default: 0 },
    stock: { type: Number, required: true, default: 0 },
    weight: { type: String },
    dimensions: { type: String },
    badge: { type: String, enum: ["New", "Bestseller", "Limited Edition", null], default: null },
    images: { type: [ProductImageSchema], default: [] },
    variants: { type: [VariantGroupSchema], default: [] },
    specs: { type: [SpecSchema], default: [] },
    highlights: { type: [HighlightSchema], default: [] },
    modelPath: { type: String },
    deliveryEstimate: { type: String, default: "3-5 business days" },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    popularity: { type: Number, default: 0 },
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: { type: String },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

ProductSchema.index({
  name: "text",
  shortDescription: "text",
  sku: "text",
  brand: "text",
  "variants.options.label": "text",
});

export type ProductDoc = InferSchemaType<typeof ProductSchema> & { _id: mongoose.Types.ObjectId };

export const Product =
  (mongoose.models.Product as Model<ProductDoc>) ?? mongoose.model<ProductDoc>("Product", ProductSchema);
