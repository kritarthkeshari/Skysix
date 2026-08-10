import Footer from "@/components/shared/Footer";
import Link from "next/link";
import React from "react";

const posts = [
  {
    id: 1,
    title: "The Evolution of Active Noise Cancellation",
    excerpt: "How our new Adaptive ANC system processes your environment 50,000 times per second to create perfect silence.",
    date: "July 24, 2026",
    category: "Technology",
    color: "bg-[#d5e2f2]"
  },
  {
    id: 2,
    title: "Designing for Comfort",
    excerpt: "An inside look into our ergonomic testing lab and how we designed ear pads that you can wear for 40 hours straight.",
    date: "July 12, 2026",
    category: "Design",
    color: "bg-[#f0ece1]"
  },
  {
    id: 3,
    title: "Firmware 2.0: What's New?",
    excerpt: "We're rolling out a massive update that improves multipoint switching speed and adds spatial audio tuning.",
    date: "June 28, 2026",
    category: "Updates",
    color: "bg-[#e2d5c4]"
  }
];

export default function BlogPage() {
  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      
      {/* Hero Section */}
      <div className="w-full flex flex-col items-center justify-center px-4 mb-24 relative z-20">
        <h1 className="text-[#1b5cb8] text-5xl md:text-7xl lg:text-[8rem] font-light leading-tight tracking-tight text-center">
          Insights
        </h1>
        <p className="text-gray-500 text-lg md:text-xl font-light mt-4 max-w-2xl text-center">
          News, stories, and engineering deep dives from the team at Skyxis.
        </p>
      </div>

      {/* Blog Grid */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-20 mb-32">
        {posts.map((post) => (
          <Link href={`#`} key={post.id} className="bg-white rounded-[2rem] p-6 shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col group cursor-pointer">
            
            {/* Image Placeholder */}
            <div className={`w-full aspect-[4/3] rounded-[1.5rem] ${post.color} mb-8 flex items-center justify-center overflow-hidden`}>
               <span className="text-black/10 font-bold text-3xl transform -rotate-6 select-none group-hover:scale-110 transition-transform duration-500">COVER IMAGE</span>
            </div>

            {/* Content */}
            <div className="flex flex-col flex-grow">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[#3b82f6] text-[10px] font-bold tracking-widest uppercase">{post.category}</span>
                <span className="text-gray-400 text-xs">{post.date}</span>
              </div>
              <h3 className="text-2xl font-light text-[#1b5cb8] mb-3 group-hover:text-blue-600 transition-colors">{post.title}</h3>
              <p className="text-gray-500 text-sm font-light leading-relaxed">{post.excerpt}</p>
            </div>
            
            <div className="mt-8 text-[#3b82f6] text-sm font-medium flex items-center gap-2 group-hover:gap-3 transition-all">
              Read More
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </div>
          </Link>
        ))}
      </div>

      <Footer />
    </main>
  );
}
