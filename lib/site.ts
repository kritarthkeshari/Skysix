// Deliberately NOT prefixed NEXT_PUBLIC_: this is only ever read server-side (metadata,
// sitemap, robots.txt), and that prefix gets inlined at build time everywhere it appears —
// which would defeat setting it per-environment via docker-compose/hosting env vars at runtime.
export const SITE_URL = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
