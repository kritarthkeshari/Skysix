// Self-check for warranty date math: `npx tsx scripts/warranty-check.ts`
import assert from "node:assert/strict";
import { addMonths, getWarrantyExpiry, CLAIM_TRANSITIONS } from "../lib/warranty";

const ymd = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");

assert.equal(ymd(addMonths(new Date(2026, 0, 31), 1)), "2026-2-28"); // clamps to month end
assert.equal(ymd(addMonths(new Date(2028, 0, 31), 1)), "2028-2-29"); // leap year
assert.equal(ymd(addMonths(new Date(2026, 5, 15), 24)), "2028-6-15");

const delivered = {
  status: "delivered",
  statusHistory: [
    { status: "placed", at: new Date(2026, 0, 1) },
    { status: "delivered", at: new Date(2026, 0, 10) },
  ],
};
assert.equal(ymd(getWarrantyExpiry(delivered, 12)!), "2027-1-10"); // counts from delivery, not placement
assert.equal(getWarrantyExpiry(delivered, 0), null);
assert.equal(getWarrantyExpiry(delivered, undefined), null);
assert.equal(getWarrantyExpiry({ ...delivered, status: "shipped" }, 12), null);

assert.deepEqual(CLAIM_TRANSITIONS.closed, []);
assert.ok(!CLAIM_TRANSITIONS.submitted.includes("resolved")); // can't skip approval

console.log("warranty-check: ok");
