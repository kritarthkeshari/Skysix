import Footer from "@/components/shared/Footer";
import AboutContent from "@/components/about/AboutContent";
import { getPageBySlug } from "@/lib/server/pages";
import { getAboutContent } from "@/lib/server/models/AboutContent";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

const FALLBACK_TITLE = "Designing the sound of silence.";
const FALLBACK_INTRO =
  "Founded in 2026, Skyxis emerged from a simple realization: the world is too loud, and the technology designed to quiet it was too complex. We set out to build audio tools that feel invisible.";

// Rendered on-demand rather than pre-generated: this is a CMS page and Vercel's build
// environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const page = await getPageBySlug("about");
  return {
    title: page?.seoTitle || "About | Skyxis",
    description: page?.seoDescription || page?.excerpt || FALLBACK_INTRO,
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const [page, about] = await Promise.all([getPageBySlug("about"), getAboutContent()]);
  const title = page?.title || FALLBACK_TITLE;
  const intro = page?.excerpt || FALLBACK_INTRO;
  const sanitizedAbout = {
    ...about,
    missionHeading: sanitizePageHtml(about.missionHeading),
    storyBlocks: about.storyBlocks.map((block) => ({ ...block, text: sanitizePageHtml(block.text) })),
    values: about.values.map((value) => ({ ...value, description: sanitizePageHtml(value.description) })),
  };

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      <AboutContent
        title={title}
        intro={intro}
        missionHeading={sanitizedAbout.missionHeading}
        storyBlocks={sanitizedAbout.storyBlocks}
        values={sanitizedAbout.values}
      />
      <Footer />
    </main>
  );
}
