export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm flex flex-col animate-pulse" aria-hidden="true">
      <div className="w-full aspect-square rounded-[1.5rem] bg-gray-100 mb-8" />
      <div className="h-5 bg-gray-100 rounded-full w-3/4 mb-3" />
      <div className="h-3 bg-gray-100 rounded-full w-full mb-2" />
      <div className="h-3 bg-gray-100 rounded-full w-5/6 mb-6" />
      <div className="flex items-center justify-between mt-auto">
        <div className="h-6 bg-gray-100 rounded-full w-16" />
        <div className="h-9 bg-gray-100 rounded-full w-24" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      role="status"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
