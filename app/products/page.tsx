import Footer from "@/components/shared/Footer";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const products = [
  {
    id: "skyxis-pulse",
    name: "Skyxis Pulse",
    description: "Premium wireless headphones with industry-leading adaptive ANC.",
    price: "$299",
    tag: "NEW",
    placeholderColor: "bg-[#d5e2f2]"
  },
  {
    id: "skyxis-buds",
    name: "Skyxis Buds",
    description: "True wireless earbuds offering pristine sound and all-day comfort.",
    price: "$149",
    tag: "POPULAR",
    placeholderColor: "bg-[#f0ece1]"
  },
  {
    id: "skyxis-power",
    name: "Skyxis Power 70W",
    description: "Ultra-fast GaN charger to keep all your devices powered.",
    price: "$49",
    tag: "ACCESSORY",
    placeholderColor: "bg-[#e2d5c4]"
  }
];

export default function ProductsPage() {
  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      {/* Hero Section */}
      <div className="w-full flex flex-col items-center justify-center px-4 mb-24 relative z-20">
        <h1 className="text-[#1b5cb8] text-5xl md:text-7xl lg:text-[8rem] font-light leading-tight tracking-tight text-center">
          Our Lineup
        </h1>
        <p className="text-gray-500 text-lg md:text-xl font-light mt-4 max-w-2xl text-center">
          Discover the tools designed to elevate your listening experience and silence your world.
        </p>
      </div>

      {/* Product Grid */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-20">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col group">
            
            {/* Image Placeholder Area */}
            <div className={`w-full aspect-square rounded-[1.5rem] ${product.placeholderColor} mb-8 flex items-center justify-center relative overflow-hidden`}>
              <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-md px-3 py-1 rounded-full">
                <span className="text-[#3b82f6] text-[10px] font-bold tracking-widest uppercase">{product.tag}</span>
              </div>
              <span className="text-black/10 font-bold text-4xl transform -rotate-12 select-none group-hover:scale-110 transition-transform duration-500">IMAGE</span>
            </div>

            {/* Text Area */}
            <div className="flex flex-col flex-grow justify-between">
              <div>
                <h3 className="text-2xl font-light text-[#1b5cb8] mb-2">{product.name}</h3>
                <p className="text-gray-500 text-sm font-light leading-relaxed mb-6">{product.description}</p>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-gray-800 font-bold text-xl">{product.price}</span>
                <Link href={`/products/${product.id}`} className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-6 py-2 rounded-full transition-colors">
                  Buy Now
                </Link>
              </div>
            </div>

          </div>
        ))}
      </div>

      <Footer />
    </main>
  );
}
