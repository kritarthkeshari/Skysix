"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const EMPTY: ContactFormData = { name: "", email: "", phone: "", subject: "General Enquiry", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState<ContactFormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof ContactFormData, string>> = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email.";
    if (!form.message.trim()) nextErrors.message = "Tell us how we can help.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify({ ...form, phone: form.phone || undefined }),
      });
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      setServerError(err instanceof ApiRequestError ? err.message : "Couldn't send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="mt-auto flex flex-col items-start gap-3 bg-green-50 text-[#10b981] rounded-2xl px-5 py-4">
        <div className="flex items-center gap-2 font-medium">
          <CheckCircle2 size={18} strokeWidth={1.75} />
          Message sent
        </div>
        <p className="text-sm text-[#0e8f68]">We&apos;ll reply to your email within one business day.</p>
        <button type="button" onClick={() => setSent(false)} className="text-sm underline underline-offset-2">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-auto" noValidate>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Name"
            aria-label="Name"
            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>
        <div>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="Email Address"
            aria-label="Email Address"
            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="tel"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          placeholder="Phone (optional)"
          aria-label="Phone"
          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        <input
          type="text"
          value={form.subject}
          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          placeholder="Subject"
          aria-label="Subject"
          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>
      <div>
        <textarea
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          placeholder="How can we help?"
          aria-label="How can we help?"
          rows={4}
          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
        />
        {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
      </div>
      {serverError && <p className="text-red-500 text-xs">{serverError}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium py-3 rounded-xl transition-colors w-full mt-2"
      >
        {submitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
