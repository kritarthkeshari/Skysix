"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch("/api/newsletter", { method: "POST", body: JSON.stringify({ email: email.trim() }) });
      setSubscribed(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't subscribe you. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-16 md:py-24 relative z-20 text-center">
      <h2 className="text-[#1b5cb8] text-3xl md:text-5xl font-light mb-4">Stay in the loop</h2>
      <p className="text-gray-500 font-light mb-8 max-w-xl mx-auto">
        New drops, firmware updates, and the occasional discount. No spam, ever.
      </p>

      {subscribed ? (
        <div className="inline-flex items-center gap-2 text-[#10b981] font-medium bg-green-50 px-6 py-3 rounded-full">
          <CheckCircle2 size={18} strokeWidth={1.75} />
          You&apos;re subscribed. Welcome to Skyxis.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
          <label className="flex-1">
            <span className="sr-only">Email address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-white border border-gray-100 rounded-full px-5 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-8 py-3 rounded-full transition-colors whitespace-nowrap"
          >
            {submitting ? "Subscribing..." : "Subscribe"}
          </button>
        </form>
      )}
      {error && <p className="text-red-500 text-xs mt-3">{error}</p>}
    </div>
  );
}
