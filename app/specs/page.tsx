"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductModelViewer from "@/components/canvas/ProductModelViewer";

type ProductType = "headphone" | "earphone";

const HOVER_TEXT_CLASS: Record<ProductType, string> = {
  headphone: "hover:text-[#3b82f6]",
  earphone: "hover:text-[#8b5cf6]",
};

const productData = {
  headphone: {
    name: "Skyxis Pulse",
    modelPath: "/headphone.glb",
    scale: 0.8, // Base scale for desktop, ProductModelViewer scales down for mobile
    position: [0, -0.2, 0] as [number, number, number],
    color: "bg-[#3b82f6]", // Blue
    textColor: "text-[#3b82f6]",
    specs: [
      { label: "Dimensions in cm", value: "20.5 x 18.5 x 8.0 cm" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Main Unit Weight", value: "320 g" },
      { label: "Country of Origin", value: "USA" },
      { label: "Battery Life", value: "Up to 40 Hours" },
      { label: "Bluetooth", value: "Version 5.3" },
      { label: "Noise Cancellation", value: "Adaptive ANC (50k/sec)" },
    ]
  },
  earphone: {
    name: "Skyxis Bud",
    modelPath: "/base.glb",
    scale: 2,
    position: [0, -0.5, 0] as [number, number, number],
    color: "bg-[#8b5cf6]", // Purple
    textColor: "text-[#8b5cf6]",
    specs: [
      { label: "Dimensions in cm", value: "2.5 x 2.0 x 1.8 cm" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Main Unit Weight", value: "5.4 g (per bud)" },
      { label: "Country of Origin", value: "USA" },
      { label: "Battery Life", value: "Up to 8 Hours (30h with case)" },
      { label: "Bluetooth", value: "Version 5.3" },
      { label: "Water Resistance", value: "IPX4" },
    ]
  }
};

export default function SpecsPage() {
  const [selectedProduct, setSelectedProduct] = useState<ProductType>("headphone");
  const product = productData[selectedProduct];

  return (
    <main className="relative w-full min-h-screen pt-32 pb-16 px-4 md:px-12 flex flex-col">
      
      {/* Top Bar: Back Button & Switcher */}
      <div className="w-full max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-shadow group self-start">
          <span className="text-gray-700 text-sm font-medium">Back to main page</span>
          <div className="w-6 h-6 rounded-full bg-[#8fbbf5] flex items-center justify-center text-white group-hover:bg-[#3b82f6] transition-colors">
            <ArrowLeft size={14} strokeWidth={2.5} />
          </div>
        </Link>

        {/* Product Switcher */}
        <div className="bg-white/50 backdrop-blur-md p-1.5 rounded-full flex items-center shadow-sm self-start md:self-auto border border-white/40">
          {(Object.keys(productData) as ProductType[]).map((type) => {
            const btnColor = productData[type].color;

            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedProduct(type)}
                aria-pressed={selectedProduct === type}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
                  selectedProduct === type
                    ? `${btnColor} text-white shadow-md`
                    : `text-gray-600 ${HOVER_TEXT_CLASS[type]} hover:bg-white/50`
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row flex-grow gap-8 lg:gap-16 items-stretch">
        
        {/* Left Column: 3D Model */}
        <div className="w-full lg:w-1/2 relative min-h-[400px] lg:min-h-full rounded-[2rem] flex items-center justify-center">
          <ProductModelViewer 
            modelPath={product.modelPath} 
            scale={product.scale} 
            position={product.position} 
          />
        </div>

        {/* Right Column: Specs Card */}
        <div className="w-full lg:w-1/2 flex items-center justify-center">
          <div className="bg-white rounded-[2rem] p-8 md:p-12 w-full shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h2 className={`${product.textColor} text-3xl font-light text-center mb-2 transition-colors duration-300`}>
              {product.name}
            </h2>
            <p className="text-gray-400 text-center mb-10 text-sm font-medium tracking-widest uppercase">Technical Specifications</p>
            
            <div className="flex flex-col">
              {product.specs.map((spec, idx) => (
                <div key={idx} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
                  <span className={`${product.textColor} text-base md:text-lg font-light transition-colors duration-300`}>
                    {spec.label}
                  </span>
                  <span className="text-gray-500 text-sm md:text-base font-light text-right max-w-[50%]">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </main>
  );
}
