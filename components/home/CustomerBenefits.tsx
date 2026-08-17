import { BadgeCheck, ShieldCheck, Truck } from "lucide-react";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "Every transaction is encrypted end-to-end, so your payment details stay yours.",
  },
  {
    icon: BadgeCheck,
    title: "Quality Guarantee",
    description: "Every unit is tested before it ships, backed by a 2-year warranty.",
  },
  {
    icon: Truck,
    title: "Easy Delivery",
    description: "Free delivery on orders over ₹1,500, with tracking from the moment it ships.",
  },
];

export default function CustomerBenefits() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-16 md:py-24 relative z-20">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {BENEFITS.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] p-8 md:p-10 shadow-sm"
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#3b82f6] flex items-center justify-center mb-6">
              <Icon size={22} strokeWidth={1.75} />
            </div>
            <h3 className="text-xl font-medium text-[#1b5cb8] mb-2">{title}</h3>
            <p className="text-gray-500 font-light leading-relaxed text-sm">{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
