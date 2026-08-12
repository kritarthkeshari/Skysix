import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Add Product</h1>
      <ProductForm mode="create" />
    </div>
  );
}
