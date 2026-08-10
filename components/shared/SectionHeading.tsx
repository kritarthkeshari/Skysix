interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "left";
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  const alignClass = align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <div className={`w-full flex flex-col ${alignClass} px-4 mb-12 md:mb-16 relative z-20`}>
      {eyebrow && (
        <span className="text-[#3b82f6] text-xs font-bold tracking-widest uppercase mb-3">
          {eyebrow}
        </span>
      )}
      <h2 className="text-[#1b5cb8] text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light leading-tight tracking-tight max-w-3xl">
        {title}
      </h2>
      {description && (
        <p className="text-gray-500 text-base md:text-lg font-light mt-4 max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
