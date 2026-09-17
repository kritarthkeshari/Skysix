import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { getAboutContent, AboutContent, ABOUT_VALUE_ICONS } from "@/lib/server/models/AboutContent";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

export const GET = withApiHandler(async () => {
  await connectDB();
  const content = await getAboutContent();
  return jsonOk({ content });
});

const aboutSchema = z.object({
  missionHeading: z.string().min(1).optional(),
  storyBlocks: z
    .array(
      z.object({
        image: z.string().min(1),
        alt: z.string().optional(),
        heading: z.string().min(1),
        text: z.string().min(1),
      })
    )
    .optional(),
  values: z
    .array(
      z.object({
        icon: z.enum(ABOUT_VALUE_ICONS),
        title: z.string().min(1),
        description: z.string().min(1),
      })
    )
    .optional(),
});

export const PUT = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, aboutSchema);
  if (data.missionHeading) data.missionHeading = sanitizePageHtml(data.missionHeading);
  if (data.storyBlocks) {
    data.storyBlocks = data.storyBlocks.map((block) => ({ ...block, text: sanitizePageHtml(block.text) }));
  }
  if (data.values) {
    data.values = data.values.map((value) => ({ ...value, description: sanitizePageHtml(value.description) }));
  }
  await connectDB();
  const content = await AboutContent.findByIdAndUpdate("about", { $set: data }, { new: true, upsert: true });
  return jsonOk({ content });
});
