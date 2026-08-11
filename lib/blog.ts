export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  date: string;
  category: string;
  color: string;
  image: string;
}

/** Temporary blog content. No CMS/backend exists yet — same reasoning as lib/products.ts. */
const POSTS: BlogPost[] = [
  {
    id: 1,
    slug: "evolution-of-active-noise-cancellation",
    title: "The Evolution of Active Noise Cancellation",
    excerpt:
      "How our new Adaptive ANC system processes your environment 50,000 times per second to create perfect silence.",
    content: [
      "Active noise cancellation used to mean one fixed filter, tuned once in a lab and applied to every environment you walked into. It worked reasonably well on a plane, and noticeably worse everywhere else.",
      "Adaptive ANC throws that model out. Instead of one static filter, Skyxis Pulse samples the world around you 50,000 times per second and recomputes its cancellation curve in real time — the hum of a train, the chatter of an office, and the wind on a run each get a different response, not the same generic one.",
      "The result is less about cancelling more noise and more about cancelling the right noise: a system that gets out of the way of the sounds you want to hear, like a voice calling your name, while erasing the ones you don't.",
    ],
    date: "2026-07-24",
    category: "Technology",
    color: "bg-[#d5e2f2]",
    image: "/assets/skyxis-pulse-1.jpg",
  },
  {
    id: 2,
    slug: "designing-for-comfort",
    title: "Designing for Comfort",
    excerpt:
      "An inside look into our ergonomic testing lab and how we designed ear pads that you can wear for 40 hours straight.",
    content: [
      "Most headphones are designed to feel good in a five-minute store demo. We designed Pulse to feel good on hour six of a workday.",
      "That meant building a testing lab around long-duration wear rather than first impressions: pressure-mapping headbands across hundreds of head shapes, iterating memory-foam density until clamping force stayed under fatigue thresholds for eight-hour sessions, and rejecting pad materials that felt premium at minute one but trapped heat by minute thirty.",
      "The pads that shipped on Pulse are the fourth generation of that process — not the softest option we tested, but the one that measured best across a full workday, not just the first few minutes of one.",
    ],
    date: "2026-07-12",
    category: "Design",
    color: "bg-[#f0ece1]",
    image: "/assets/skyxis-pulse-4.jpg",
  },
  {
    id: 3,
    slug: "firmware-2-0-whats-new",
    title: "Firmware 2.0: What's New?",
    excerpt:
      "We're rolling out a massive update that improves multipoint switching speed and adds spatial audio tuning.",
    content: [
      "Firmware 2.0 is the biggest update we've shipped since launch, and most of it is invisible — which is exactly the point.",
      "Multipoint switching between your phone and laptop now completes in under 400ms, down from 1.2 seconds, so a call landing on your phone no longer means a half-second of dead air on your laptop's audio first.",
      "We've also added spatial audio tuning with dynamic head tracking on supported content, and cleaned up a handful of edge cases around reconnecting after your device's Bluetooth stack resets. Update through the Skyxis app — it installs in the background and applies on your next wear.",
    ],
    date: "2026-06-28",
    category: "Updates",
    color: "bg-[#e2d5c4]",
    image: "/assets/skyxis-buds-1.jpg",
  },
];

export function getAllPosts(): BlogPost[] {
  return POSTS;
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return POSTS.find((p) => p.slug === slug);
}
