import Footer from "@/components/shared/Footer";
import React from "react";
import { ShoppingBag, MessageSquare, Headphones, ArrowRight } from "lucide-react";

export default function SupportPage() {
  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      
      {/* Hero Section */}
      <div className="w-full flex flex-col items-center justify-center px-4 mb-24 relative z-20">
        <h1 className="text-[#1b5cb8] text-5xl md:text-7xl lg:text-[8rem] font-light leading-tight tracking-tight text-center">
          How can we help?
        </h1>
        <p className="text-gray-500 text-lg md:text-xl font-light mt-4 max-w-2xl text-center">
          Manage your orders or get in touch with our support team.
        </p>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-20 mb-32">
        
        {/* Cart & Orders Section */}
        <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm flex flex-col">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-6">
            <ShoppingBag size={24} strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-light text-[#1b5cb8] mb-2">Your Cart</h2>
          <p className="text-gray-500 font-light mb-8">
            Your cart is currently empty.
          </p>
          
          <div className="mt-auto p-6 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between group cursor-pointer hover:bg-gray-100 transition-colors">
            <div>
              <h3 className="text-gray-800 font-medium mb-1">Track an Order</h3>
              <p className="text-gray-500 text-sm font-light">Enter your order ID to see its status</p>
            </div>
            <ArrowRight className="text-gray-400 group-hover:text-blue-500 transition-colors" />
          </div>
        </div>

        {/* Contact Us Section */}
        <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm flex flex-col">
          <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center mb-6">
            <MessageSquare size={24} strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-light text-[#1b5cb8] mb-2">Contact Us</h2>
          <p className="text-gray-500 font-light mb-8">
            Have a question about a product or need technical support? Send us a message.
          </p>
          
          <form className="flex flex-col gap-4 mt-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input 
                type="text" 
                placeholder="Name" 
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <input 
                type="email" 
                placeholder="Email Address" 
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <textarea 
              placeholder="How can we help?" 
              rows={4}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
            />
            <button type="button" className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium py-3 rounded-xl transition-colors w-full mt-2">
              Send Message
            </button>
          </form>
        </div>

      </div>

      {/* FAQ Quick Links */}
      <div className="w-full max-w-4xl mx-auto px-4 md:px-12 mb-32 relative z-20 text-center">
        <h3 className="text-gray-800 text-2xl font-light mb-8">Common Questions</h3>
        <div className="flex flex-wrap justify-center gap-4">
          {["Pairing Instructions", "Return Policy", "Warranty Info", "Shipping Times"].map((faq) => (
            <div key={faq} className="bg-white/50 backdrop-blur-md px-6 py-3 rounded-full border border-white text-gray-700 text-sm hover:bg-white transition-colors cursor-pointer shadow-sm">
              {faq}
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </main>
  );
}
