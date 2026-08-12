/** Human-friendly order reference, e.g. SKX-M4X2P1-8H3. Not a DB id, just a display/lookup key. */
export function generateOrderNumber(): string {
  const time = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SKX-${time}-${rand}`;
}
