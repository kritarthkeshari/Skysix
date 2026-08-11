"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "Pairing Instructions",
    answer:
      "Hold the power button for 3 seconds until the LED pulses blue, then select your Skyxis device from your phone or laptop's Bluetooth menu. Once paired, it reconnects automatically.",
  },
  {
    question: "Return Policy",
    answer:
      "Every order includes 30 days to return or exchange, no questions asked. Items must be in original condition with packaging. Refunds are issued to your original payment method.",
  },
  {
    question: "Warranty Info",
    answer:
      "All Skyxis products carry a 2-year limited warranty covering manufacturing defects. Battery capacity is also covered if it drops below 80% within the first year.",
  },
  {
    question: "Shipping Times",
    answer:
      "Headphones and earbuds ship in 2-5 business days depending on your location. Orders over ₹150 qualify for free delivery, shown automatically at checkout.",
  },
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-3 max-w-2xl mx-auto text-left">
      {FAQS.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={faq.question}
            className="bg-white/50 backdrop-blur-md rounded-2xl border border-white overflow-hidden shadow-sm"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-6 py-4 text-gray-700 hover:bg-white/60 transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
            >
              <span className="font-medium text-sm">{faq.question}</span>
              <ChevronDown
                size={18}
                className={`text-gray-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen && (
              <p className="px-6 pb-4 text-gray-500 text-sm font-light leading-relaxed">{faq.answer}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
