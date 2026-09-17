"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

interface Faq {
  id: string;
  question: string;
  answer: string;
}

export default function FaqAccordion() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<{ faqs: Faq[] }>("/api/faqs")
      .then((data) => setFaqs(data.faqs))
      .catch(() => setFaqs([]));
  }, []);

  if (faqs.length === 0) return null;

  return (
    <div className="flex flex-col gap-3 max-w-2xl mx-auto text-left">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={faq.id}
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
              <div
                className="rich-content px-6 pb-4 text-gray-500 text-sm font-light leading-relaxed"
                dangerouslySetInnerHTML={{ __html: faq.answer }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
