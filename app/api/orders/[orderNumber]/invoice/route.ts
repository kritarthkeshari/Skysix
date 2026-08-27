import PDFDocument from "pdfkit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { getCurrentUser } from "@/lib/server/auth";
import { ApiError, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";

type Params = Promise<{ orderNumber: string }>;

// pdfkit's built-in fonts (Helvetica) only cover WinAnsi — no ₹ glyph — so unlike the on-site
// formatPrice() this renders as "Rs." instead of silently corrupting into a stray superscript-1.
function pdfPrice(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString("en-IN")}`;
}

function buildInvoicePdf(order: ReturnType<typeof serializeOrder>): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(18).fillColor("#2b5ba3").text("SKYXIS", { continued: false });
    doc.moveDown(0.5);
    doc.fontSize(20).fillColor("#111827").text("Invoice");
    doc
      .fontSize(10)
      .fillColor("#6b7280")
      .text(
        `Order ${order.orderNumber} · ${new Date(order.placedAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}`
      );
    doc.moveDown(1.2);

    const colLeft = 50;
    const colRight = 320;
    const topY = doc.y;

    doc.fontSize(9).fillColor("#9ca3af").text("BILLED TO", colLeft, topY);
    doc
      .fontSize(10)
      .fillColor("#111827")
      .text(order.address.name, colLeft, doc.y + 2)
      .fillColor("#4b5563")
      .text(`${order.address.house}, ${order.address.street}`)
      .text(`${order.address.city}, ${order.address.state} ${order.address.pinCode}`)
      .text(order.address.country)
      .text(order.address.mobile);

    doc.fontSize(9).fillColor("#9ca3af").text("PAYMENT", colRight, topY);
    doc
      .fontSize(10)
      .fillColor("#4b5563")
      .text(`Method: ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Online (Razorpay)"}`, colRight, doc.y + 2)
      .text(`Status: ${order.paymentStatus}`, colRight)
      .moveDown(0.5)
      .fontSize(9)
      .fillColor("#9ca3af")
      .text("EMAIL", colRight)
      .fontSize(10)
      .fillColor("#4b5563")
      .text(order.email, colRight);

    doc.moveDown(2);

    const tableTop = doc.y;
    const cols = { item: 50, qty: 330, price: 400, amount: 470 };
    doc.fontSize(9).fillColor("#9ca3af");
    doc.text("ITEM", cols.item, tableTop);
    doc.text("QTY", cols.qty, tableTop, { width: 50, align: "right" });
    doc.text("PRICE", cols.price, tableTop, { width: 60, align: "right" });
    doc.text("AMOUNT", cols.amount, tableTop, { width: 75, align: "right" });
    doc
      .moveTo(50, tableTop + 16)
      .lineTo(545, tableTop + 16)
      .strokeColor("#e5e7eb")
      .stroke();

    let y = tableTop + 24;
    for (const item of order.items) {
      doc.fontSize(10).fillColor("#111827").text(item.name, cols.item, y, { width: 260 });
      const variantLine = Object.entries(item.selectedVariants)
        .map(([k, v]) => `${k}: ${v}`)
        .join(", ");
      let rowHeight = 16;
      if (variantLine) {
        doc.fontSize(8).fillColor("#9ca3af").text(variantLine, cols.item, doc.y, { width: 260 });
        rowHeight = doc.y - y + 14;
      }
      doc.fontSize(10).fillColor("#4b5563");
      doc.text(String(item.quantity), cols.qty, y, { width: 50, align: "right" });
      doc.text(pdfPrice(item.price), cols.price, y, { width: 60, align: "right" });
      doc.fillColor("#111827").text(pdfPrice(item.subtotal), cols.amount, y, { width: 75, align: "right" });
      y += rowHeight;
      doc.moveTo(50, y).lineTo(545, y).strokeColor("#f3f4f6").stroke();
      y += 8;
    }

    doc.y = y + 12;
    const totalsX = 380;
    const totalsWidth = 165;
    function totalRow(label: string, value: string, opts?: { color?: string; bold?: boolean }) {
      doc
        .fontSize(10)
        .fillColor(opts?.color ?? "#6b7280")
        .text(label, totalsX, doc.y, { width: 90, continued: false });
      doc
        .fontSize(opts?.bold ? 13 : 10)
        .fillColor(opts?.color ?? "#111827")
        .text(value, totalsX, doc.y - (opts?.bold ? 15 : 12.5), { width: totalsWidth, align: "right" });
      doc.moveDown(0.3);
    }

    totalRow("Subtotal", pdfPrice(order.subtotal));
    if (order.discount > 0) {
      totalRow(`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`, `-${pdfPrice(order.discount)}`, {
        color: "#10b981",
      });
    }
    totalRow("Shipping", order.deliveryFee === 0 ? "Free" : pdfPrice(order.deliveryFee));
    if (order.tax > 0) totalRow("Tax", pdfPrice(order.tax));
    doc
      .moveTo(totalsX, doc.y + 2)
      .lineTo(545, doc.y + 2)
      .strokeColor("#e5e7eb")
      .stroke();
    doc.moveDown(0.6);
    totalRow("Total", pdfPrice(order.total), { bold: true });

    doc.fontSize(9).fillColor("#9ca3af").text("Thank you for shopping with Skyxis.", 50, 760, {
      width: 495,
      align: "center",
    });

    doc.end();
  });
}

/** Streams the invoice as a real PDF download (Content-Disposition: attachment) — no page navigation involved. */
export const GET = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const { orderNumber } = await params;
  await connectDB();
  const doc = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!doc) throw new ApiError(404, "Order not found.");

  const user = await getCurrentUser();
  const isOwner = user && doc.user.toString() === user._id.toString();
  const isAdmin = user?.role === "admin";
  if (!isOwner && !isAdmin) throw new ApiError(403, "You don't have access to this order.");

  const order = serializeOrder(doc);
  const pdf = await buildInvoicePdf(order);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${order.orderNumber}.pdf"`,
      "Content-Length": String(pdf.length),
    },
  });
});
