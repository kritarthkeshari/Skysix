"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Package,
  MapPin,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Heart,
  Star,
  Ticket,
  Copy,
  Check,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Order } from "@/lib/orders";
import { Address, AddressInput, createAddress, updateAddress, deleteAddress } from "@/lib/api/addresses";
import { updateProfile, changePassword } from "@/lib/api/account";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import AddressForm from "@/components/checkout/AddressForm";
import RatingStars from "@/components/shared/RatingStars";
import Footer from "@/components/shared/Footer";
import SectionHeading from "@/components/shared/SectionHeading";
import EmptyState from "@/components/shared/EmptyState";
import { ClaimCard } from "@/components/support/WarrantyClaims";
import { WarrantyClaim, getMyWarrantyClaims } from "@/lib/warranty";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

const STATUS_LABELS: Record<string, string> = {
  placed: "Order Placed",
  confirmed: "Confirmed",
  processing: "Processing",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

const STATUS_COLORS: Record<string, string> = {
  delivered: "text-[#10b981] bg-green-50",
  cancelled: "text-red-500 bg-red-50",
  returned: "text-red-500 bg-red-50",
};

const TABS = [
  { key: "orders", label: "My Orders", icon: Package },
  { key: "addresses", label: "Addresses", icon: MapPin },
  { key: "warranty", label: "Warranty Claims", icon: ShieldCheck },
  { key: "reviews", label: "My Reviews", icon: Star },
  { key: "coupons", label: "Coupons", icon: Ticket },
  { key: "profile", label: "Profile", icon: User },
  { key: "settings", label: "Settings", icon: Settings },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function AccountClient({
  user,
  initialAddresses,
  initialOrders,
}: {
  user: { name: string; email: string; phone: string; avatarUrl: string };
  initialAddresses: Address[];
  initialOrders: Order[];
}) {
  const [tab, setTab] = useState<TabKey>("orders");

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      <SectionHeading title="My Account" description={`Welcome back, ${user.name}.`} />

      <div className="w-full max-w-6xl mx-auto px-4 md:px-12 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <nav className="bg-white rounded-[2rem] p-4 shadow-sm flex lg:flex-col gap-1 overflow-x-auto">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium whitespace-nowrap transition-colors ${
                  tab === key ? "bg-blue-50 text-[#1b5cb8]" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <Icon size={18} strokeWidth={1.75} />
                {label}
              </button>
            ))}
            <Link
              href="/wishlist"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium whitespace-nowrap text-gray-500 hover:bg-gray-50 transition-colors"
            >
              <Heart size={18} strokeWidth={1.75} />
              Wishlist
            </Link>
            <LogoutButton />
          </nav>

          <div className="lg:col-span-3 bg-white rounded-[2rem] p-6 md:p-8 shadow-sm">
            {tab === "orders" && <OrdersTab orders={initialOrders} />}
            {tab === "addresses" && <AddressesTab initialAddresses={initialAddresses} />}
            {tab === "warranty" && <WarrantyTab />}
            {tab === "reviews" && <ReviewsTab />}
            {tab === "coupons" && <CouponsTab />}
            {tab === "profile" && <ProfileTab user={user} />}
            {tab === "settings" && <SettingsTab />}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}

function LogoutButton() {
  const { logout } = useAuth();
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await logout();
        router.push("/");
        router.refresh();
      }}
      className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium whitespace-nowrap text-red-500 hover:bg-red-50 transition-colors mt-auto"
    >
      <LogOut size={18} strokeWidth={1.75} />
      Log Out
    </button>
  );
}

function OrdersTab({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="Your order history will show up here once you place your first order."
        action={
          <Link
            href="/products"
            className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-6 py-2.5 rounded-full transition-colors"
          >
            Shop Now
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {orders.map((order) => (
        <Link
          key={order.id}
          href={`/orders/${encodeURIComponent(order.orderNumber)}`}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50 hover:bg-gray-100 rounded-2xl px-5 py-4 transition-colors"
        >
          <div>
            <p className="text-sm font-mono font-medium text-gray-800">{order.orderNumber}</p>
            <p className="text-xs text-gray-400 mt-1">
              {new Date(order.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}{" "}
              · {order.items.length} item{order.items.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-medium px-3 py-1 rounded-full ${STATUS_COLORS[order.status] ?? "text-[#1b5cb8] bg-blue-50"}`}
            >
              {STATUS_LABELS[order.status]}
            </span>
            <span className="text-sm font-medium text-gray-800">{formatPrice(order.total)}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function AddressesTab({ initialAddresses }: { initialAddresses: Address[] }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(data: AddressInput) {
    try {
      setAddresses(await createAddress(data));
      setAdding(false);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save that address.");
    }
  }

  async function handleUpdate(id: string, data: AddressInput) {
    try {
      setAddresses(await updateAddress(id, data));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save that address.");
    }
  }

  async function handleDelete(id: string) {
    try {
      setAddresses(await deleteAddress(id));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't delete that address.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-medium text-gray-800">Saved Addresses</h2>
        {!adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
          >
            <Plus size={16} strokeWidth={2} />
            Add Address
          </button>
        )}
      </div>

      {error && (
        <p className="text-red-500 text-sm mb-4" role="alert">
          {error}
        </p>
      )}

      {adding && (
        <div className="bg-gray-50 rounded-2xl p-5 mb-6">
          <AddressForm onSubmit={handleCreate} onCancel={() => setAdding(false)} submitLabel="Save Address" />
        </div>
      )}

      {addresses.length === 0 && !adding ? (
        <EmptyState icon={MapPin} title="No saved addresses" description="Add an address to speed up checkout." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((addr) =>
            editingId === addr._id ? (
              <div key={addr._id} className="bg-gray-50 rounded-2xl p-5 sm:col-span-2">
                <AddressForm
                  initial={addr}
                  onSubmit={(data) => handleUpdate(addr._id, data)}
                  onCancel={() => setEditingId(null)}
                  submitLabel="Update Address"
                />
              </div>
            ) : (
              <div key={addr._id} className="rounded-2xl border-2 border-gray-100 px-4 py-4 flex flex-col gap-2">
                <div className="flex items-start justify-between">
                  <p className="text-sm font-medium text-gray-800">
                    {addr.name}
                    {addr.isDefault && (
                      <span className="ml-2 text-[10px] font-medium text-[#1b5cb8] bg-blue-50 px-2 py-0.5 rounded-full align-middle">
                        Default
                      </span>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(addr._id)}
                      aria-label="Edit address"
                      className="text-gray-400 hover:text-[#1b5cb8]"
                    >
                      <Pencil size={15} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(addr._id)}
                      aria-label="Delete address"
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={15} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  {addr.house}, {addr.street}, {addr.city}, {addr.state} {addr.pinCode}, {addr.country}
                </p>
                <p className="text-xs text-gray-400">{addr.mobile}</p>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

interface MyReview {
  id: string;
  productSlug: string;
  productName: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  date: string;
}

const REVIEW_STATUS_LABELS: Record<string, string> = {
  pending: "Pending Approval",
  approved: "Published",
  rejected: "Not Approved",
};
const REVIEW_STATUS_COLORS: Record<string, string> = {
  pending: "text-amber-600 bg-amber-50",
  approved: "text-[#10b981] bg-green-50",
  rejected: "text-red-500 bg-red-50",
};

function ReviewsTab() {
  const [reviews, setReviews] = useState<MyReview[] | null>(null);

  useEffect(() => {
    apiFetch<{ reviews: MyReview[] }>("/api/reviews/mine")
      .then((data) => setReviews(data.reviews))
      .catch(() => setReviews([]));
  }, []);

  if (reviews === null) return <p className="text-gray-400 text-sm">Loading...</p>;

  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={Star}
        title="No reviews yet"
        description="Reviews you submit on products you've purchased will show up here."
      />
    );
  }

  return (
    <div className="flex flex-col divide-y divide-gray-50">
      {reviews.map((r) => (
        <div key={r.id} className="py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Link href={`/products/${r.productSlug}`} className="text-sm font-medium text-[#1b5cb8] hover:underline">
                {r.productName}
              </Link>
              <div className="mt-1">
                <RatingStars rating={r.rating} showCount={false} size={13} />
              </div>
            </div>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${REVIEW_STATUS_COLORS[r.status]}`}>
              {REVIEW_STATUS_LABELS[r.status]}
            </span>
          </div>
          <h4 className="text-sm font-medium text-gray-800 mt-2">{r.title}</h4>
          <p className="text-sm text-gray-500 mt-0.5">{r.body}</p>
        </div>
      ))}
    </div>
  );
}

function WarrantyTab() {
  const [claims, setClaims] = useState<WarrantyClaim[] | null>(null);

  useEffect(() => {
    getMyWarrantyClaims()
      .then(setClaims)
      .catch(() => setClaims([]));
  }, []);

  if (claims === null) return <p className="text-gray-400 text-sm">Loading...</p>;

  if (claims.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No warranty claims"
        description="Open a delivered order from My Orders and choose Claim Warranty on the item that needs service."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {claims.map((c) => (
        <ClaimCard
          key={c.id}
          claim={c}
          reply={{
            mode: "customer",
            onUpdated: (updated) =>
              setClaims((prev) => (prev ? prev.map((x) => (x.id === updated.id ? updated : x)) : prev)),
          }}
        />
      ))}
    </div>
  );
}

interface MyCoupon {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  scopeType: "all" | "category" | "product";
  scopeValue?: string;
  minOrderAmount: number;
  expiryDate: string;
}

function CouponsTab() {
  const [coupons, setCoupons] = useState<MyCoupon[] | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ coupons: MyCoupon[] }>("/api/coupons/active")
      .then((data) => setCoupons(data.coupons))
      .catch(() => setCoupons([]));
  }, []);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      // clipboard unavailable: the code is still visible to copy manually
    }
  }

  if (coupons === null) return <p className="text-gray-400 text-sm">Loading...</p>;

  if (coupons.length === 0) {
    return <EmptyState icon={Ticket} title="No coupons available" description="Check back later for offers." />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {coupons.map((c) => (
        <div
          key={c.code}
          className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-5 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-[#1b5cb8] text-lg">{c.code}</span>
            <button
              type="button"
              onClick={() => copyCode(c.code)}
              aria-label={`Copy code ${c.code}`}
              className="text-gray-400 hover:text-[#1b5cb8]"
            >
              {copiedCode === c.code ? <Check size={16} className="text-[#10b981]" /> : <Copy size={16} />}
            </button>
          </div>
          <p className="text-sm text-gray-700 font-medium">
            {c.discountType === "percentage" ? `${c.discountValue}% off` : `${formatPrice(c.discountValue)} off`}
            {c.scopeType !== "all" && ` — ${c.scopeType}: ${c.scopeValue}`}
          </p>
          {c.minOrderAmount > 0 && <p className="text-xs text-gray-400">Min. order {formatPrice(c.minOrderAmount)}</p>}
          <p className="text-xs text-gray-400">
            Valid until{" "}
            {new Date(c.expiryDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      ))}
    </div>
  );
}

function ProfileTab({ user }: { user: { name: string; email: string; phone: string; avatarUrl: string } }) {
  const { refresh } = useAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSaved(false);
    setError(null);
    try {
      await updateProfile({ name, phone, avatarUrl });
      await refresh();
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save your profile.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="text-xl font-medium text-gray-800 mb-6">Profile</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-50 overflow-hidden shrink-0 flex items-center justify-center text-[#1b5cb8] font-medium text-xl">
            {avatarUrl && !avatarBroken ? (
              // eslint-disable-next-line @next/next/no-img-element -- arbitrary customer-submitted URL
              <img
                src={avatarUrl}
                alt=""
                className="w-full h-full object-cover"
                onError={() => setAvatarBroken(true)}
              />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </div>
          <label className="flex-1 flex flex-col text-sm font-medium text-gray-700">
            Profile Picture URL
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </label>
        </div>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Full Name
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Email
          <input value={user.email} disabled className={`${inputClass} opacity-60 cursor-not-allowed`} />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Mobile Number
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
        </label>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {saved && <p className="text-[#10b981] text-sm">Profile updated.</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 self-start bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-6 py-2.5 rounded-full transition-colors"
        >
          {submitting ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

function SettingsTab() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSaved(false);
    setError(null);
    try {
      await changePassword({ currentPassword, newPassword });
      setSaved(true);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't change your password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="text-xl font-medium text-gray-800 mb-6">Change Password</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Current Password
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          New Password
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {saved && <p className="text-[#10b981] text-sm">Password changed.</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 self-start bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-6 py-2.5 rounded-full transition-colors"
        >
          {submitting ? "Saving..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
