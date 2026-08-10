interface QuantitySelectorProps {
  quantity: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
}

export default function QuantitySelector({
  quantity,
  onChange,
  min = 1,
  max = 99,
}: QuantitySelectorProps) {
  return (
    <div
      className="inline-flex items-center bg-gray-50 border border-gray-100 rounded-full"
      role="group"
      aria-label="Quantity"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-[#3b82f6] disabled:opacity-30 disabled:hover:text-gray-600 transition-colors rounded-full focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
      >
        &minus;
      </button>
      <span className="w-8 text-center text-gray-800 font-medium tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-[#3b82f6] disabled:opacity-30 disabled:hover:text-gray-600 transition-colors rounded-full focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
      >
        +
      </button>
    </div>
  );
}
