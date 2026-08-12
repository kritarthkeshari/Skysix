import { notFound } from "next/navigation";
import { connectDB } from "@/lib/server/db";
import { Product } from "@/lib/server/models/Product";
import { serializeAdminProduct } from "@/lib/server/serialize";
import ProductForm from "@/components/admin/ProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectDB();
  const doc = await Product.findOne({ slug });
  if (!doc) notFound();

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Edit Product</h1>
      <ProductForm mode="edit" initial={serializeAdminProduct(doc)} />
    </div>
  );
}
