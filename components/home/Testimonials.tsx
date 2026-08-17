import { Quote } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import RatingStars from "@/components/shared/RatingStars";
import { Testimonial } from "@/lib/server/testimonials";

export default function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) return null;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-16 md:py-24 relative z-20">
      <SectionHeading eyebrow="Testimonials" title="What listeners are saying" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] p-8 shadow-sm flex flex-col"
          >
            <Quote size={24} className="text-blue-100 mb-4" fill="currentColor" strokeWidth={0} aria-hidden="true" />
            <RatingStars rating={t.rating} showCount={false} />
            <h3 className="text-base font-medium text-gray-800 mt-3 mb-1.5">{t.title}</h3>
            <p className="text-gray-500 font-light leading-relaxed text-sm flex-1 line-clamp-4">{t.body}</p>
            <p className="text-xs font-medium text-[#1b5cb8] mt-4">{t.author}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
