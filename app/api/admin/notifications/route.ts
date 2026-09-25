import { connectDB } from "@/lib/server/db";
import { Review } from "@/lib/server/models/Review";
import { Contact } from "@/lib/server/models/Contact";
import { Product } from "@/lib/server/models/Product";
import { WarrantyClaim } from "@/lib/server/models/WarrantyClaim";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  await connectDB();

  const [pendingReviews, newEnquiries, newClaims, lowStockProducts] = await Promise.all([
    Review.countDocuments({ status: "pending" }),
    Contact.countDocuments({ status: "new" }),
    WarrantyClaim.countDocuments({ status: "submitted" }),
    Product.find({ stock: { $lte: 10, $gt: 0 } })
      .select("name stock")
      .limit(5),
  ]);

  const items: { id: string; message: string; href: string }[] = [];
  if (pendingReviews > 0) {
    items.push({
      id: "reviews",
      message: `${pendingReviews} review${pendingReviews === 1 ? "" : "s"} awaiting moderation`,
      href: "/admin/reviews",
    });
  }
  if (newEnquiries > 0) {
    items.push({
      id: "contact",
      message: `${newEnquiries} new contact ${newEnquiries === 1 ? "enquiry" : "enquiries"}`,
      href: "/admin/contact",
    });
  }
  if (newClaims > 0) {
    items.push({
      id: "warranty",
      message: `${newClaims} new warranty claim${newClaims === 1 ? "" : "s"}`,
      href: "/admin/warranty-claims",
    });
  }
  for (const p of lowStockProducts) {
    items.push({
      id: `stock-${p._id}`,
      message: `${p.name} is low on stock (${p.stock} left)`,
      href: "/admin/inventory",
    });
  }

  return jsonOk({ items, count: items.length });
});
