/**
 * One-time / idempotent DB seed: catalogue, categories, and a default admin user.
 * Run with `npm run seed` (needs MONGODB_URI in the environment — see .env.example).
 */
import { config } from "dotenv";
// Mirrors Next.js's own env precedence: .env first, then .env.local overrides it.
config();
config({ path: ".env.local", override: true });

import { connectDB } from "../lib/server/db";
import { Product } from "../lib/server/models/Product";
import { Category } from "../lib/server/models/Category";
import { User } from "../lib/server/models/User";
import { Page } from "../lib/server/models/Page";
import { FaqItem } from "../lib/server/models/FaqItem";
import { hashPassword } from "../lib/server/auth";
import { SEED_PRODUCTS, SEED_CATEGORIES, SEED_PAGES, SEED_FAQS } from "../lib/server/seed-data";

async function main() {
  await connectDB();

  for (const category of SEED_CATEGORIES) {
    await Category.updateOne({ slug: category.slug }, { $set: category }, { upsert: true });
  }
  console.log(`Seeded ${SEED_CATEGORIES.length} categories.`);

  for (const product of SEED_PRODUCTS) {
    await Product.updateOne({ slug: product.slug }, { $set: product }, { upsert: true });
  }
  console.log(`Seeded ${SEED_PRODUCTS.length} products.`);

  for (const page of SEED_PAGES) {
    await Page.updateOne({ slug: page.slug }, { $setOnInsert: page }, { upsert: true });
  }
  console.log(`Seeded ${SEED_PAGES.length} CMS pages (existing ones left untouched).`);

  const faqCount = await FaqItem.countDocuments();
  if (faqCount === 0) {
    await FaqItem.insertMany(SEED_FAQS);
    console.log(`Seeded ${SEED_FAQS.length} FAQs.`);
  } else {
    console.log("FAQs already exist, skipped seeding.");
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@skyxis.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "Skyxis Admin",
      email: adminEmail,
      passwordHash: await hashPassword(adminPassword),
      role: "admin",
    });
    console.log(`Created admin user: ${adminEmail} / ${adminPassword} (change this password after first login).`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
