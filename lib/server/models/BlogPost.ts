import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const BlogPostSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true }, // HTML, sanitized on write and read — see lib/server/htmlContent.ts
    date: { type: Date, default: Date.now },
    category: { type: String, required: true },
    color: { type: String, default: "bg-gray-100" },
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

export type BlogPostDoc = InferSchemaType<typeof BlogPostSchema> & { _id: mongoose.Types.ObjectId };

export const BlogPost =
  (mongoose.models.BlogPost as Model<BlogPostDoc>) ?? mongoose.model<BlogPostDoc>("BlogPost", BlogPostSchema);
