/** Parcel dimension/weight parsing from the free-text fields products carry (weight, dimensions). */

export const DEFAULT_DIMENSIONS_CM = { length: 15, breadth: 12, height: 8 };

/** Parses "250g", "0.5 kg", "500" → kilograms. Bare numbers are read as grams. Null if unparseable. */
export function parseWeightKg(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const m = String(raw)
    .toLowerCase()
    .match(/([\d.]+)\s*(kg|kilogram|g|gram|grams)?/);
  if (!m) return null;
  const n = Number(m[1]);
  if (!isFinite(n) || n <= 0) return null;
  const unit = m[2] ?? "g";
  return unit.startsWith("k") ? n : n / 1000;
}

/** Parses "10x8x4", "10 x 8 x 4 cm" → {length, breadth, height} in cm. Null unless all three parse. */
export function parseDimensionsCm(
  raw: string | undefined | null
): { length: number; breadth: number; height: number } | null {
  if (!raw) return null;
  const nums = String(raw).match(/[\d.]+/g);
  if (!nums || nums.length < 3) return null;
  const [length, breadth, height] = nums.slice(0, 3).map(Number);
  if (![length, breadth, height].every((x) => isFinite(x) && x > 0)) return null;
  return { length, breadth, height };
}
