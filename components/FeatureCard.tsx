import React from 'react';

interface FeatureCardProps {
  title: React.ReactNode;
  description: string;
  tags: string[];
  imagePlaceholderColor?: string;
  imageOverlay?: React.ReactNode;
}

export default function FeatureCard({
  title,
  description,
  tags,
  imagePlaceholderColor = "bg-gray-100",
  imageOverlay,
}: FeatureCardProps) {
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row gap-4 px-4 py-4 md:py-8">
      {/* Left Text Box */}
      <div className="bg-white rounded-[2rem] p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col justify-between w-full md:w-[45%] min-h-[400px] md:min-h-[500px] shadow-sm">
        <div>
          <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light text-[#1b5cb8] leading-tight mb-6 md:mb-8">
            {title}
          </h3>
          <p className="text-gray-500 text-base md:text-lg font-light leading-relaxed max-w-sm">
            {description}
          </p>
        </div>
        
        {/* Tags */}
        <div className="flex flex-wrap gap-3 md:gap-4 mt-8 md:mt-12">
          {tags.map((tag, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-[#3b82f6] rounded-full" />
              <span className="text-[#3b82f6] text-[10px] md:text-xs font-bold tracking-widest uppercase">
                {tag}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Image Box */}
      <div className={`relative rounded-[2rem] w-full md:w-[55%] min-h-[300px] md:min-h-[500px] overflow-hidden ${imagePlaceholderColor} flex items-center justify-center`}>
        {/* If we had actual images, we'd put an <Image> here. For now, placeholders and overlays. */}
        {imageOverlay}
      </div>
    </div>
  );
}
