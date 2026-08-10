"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

const EMPTY: ContactFormData = { name: "", email: "", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState<ContactFormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof ContactFormData, string>> = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email.";
    if (!form.message.trim()) nextErrors.message = "Tell us how we can help.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSent(true);
      setForm(EMPTY);
    }
  }

  if (sent) {
    return (
      <div className="mt-auto flex flex-col items-start gap-3 bg-green-50 text-[#10b981] rounded-2xl px-5 py-4">
        <div className="flex items-center gap-2 font-medium">
          <CheckCircle2 size={18} strokeWidth={1.75} />
          Message sent
        </div>
        <p className="text-sm text-[#0e8f68]">
          We&apos;ll reply to your email within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="text-sm underline underline-offset-2"
        >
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
      <button
        type="submit"
        className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium py-3 rounded-xl transition-colors w-full mt-2"
      >
        Send Message
      </button>
    </form>
  );
}
