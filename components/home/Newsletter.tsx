"use client";

import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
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
    <div className="w-full max-w-3xl mx-auto px-4 py-16 md:py-24 relative z-20">
      <div className="relative overflow-hidden bg-white rounded-[2.5rem] border border-gray-100 shadow-sm px-6 py-10 sm:px-10 sm:py-14 md:px-16 md:py-16 text-center">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-blue-50 rounded-full blur-3xl" aria-hidden="true" />
        <div className="absolute -left-16 -bottom-20 w-56 h-56 bg-blue-50 rounded-full blur-3xl" aria-hidden="true" />

        <div className="relative z-10">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-[#3b82f6] flex items-center justify-center mx-auto mb-5">
            <Mail size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="text-[#3b82f6] text-xs font-bold tracking-widest uppercase mb-3 block">Newsletter</span>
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
              <label className="flex-1 relative">
                <span className="sr-only">Email address</span>
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-gray-50 border border-gray-200 rounded-full pl-11 pr-5 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/40 focus:border-[#3b82f6] transition-colors"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-8 py-3 rounded-full transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b5cb8]"
              >
                {submitting ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          )}
          {error && <p className="text-red-500 text-xs mt-3">{error}</p>}
        </div>
      </div>
    </div>
  );
}
