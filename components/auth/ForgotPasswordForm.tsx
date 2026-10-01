"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

export default function ForgotPasswordForm() {
  const router = useRouter();

  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [requested, setRequested] = useState(false);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const data = await apiFetch<{ ok: boolean; devCode?: string }>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setDevCode(data.devCode ?? null);
      setRequested(true);
      setStep("reset");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't send reset code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email, code, newPassword }),
      });
      router.push("/login?reset=success");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't reset your password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "reset") {
    return (
      <form onSubmit={handleReset} className="flex flex-col gap-4">
        {devCode ? (
          <p className="text-sm bg-blue-50 text-[#1b5cb8] rounded-xl px-3 py-2.5" role="status">
            Dev mode — your reset code is: <strong>{devCode}</strong>. In production this would be emailed to you.
          </p>
        ) : (
          requested && (
            <p className="text-sm text-gray-500 bg-gray-50 rounded-xl px-3 py-2.5" role="status">
              If an account exists for that email, a reset code was generated for it.
            </p>
          )
        )}
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Reset Code
          <input
            required
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={inputClass}
          />
        </label>
        <div className="flex flex-col text-sm font-medium text-gray-700">
          <label htmlFor="reset-password-input">New Password</label>
          <div className="relative mt-1.5">
            <input
              id="reset-password-input"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-4 pr-11 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none p-1 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-red-500 text-sm" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium py-3 rounded-full transition-colors"
        >
          {submitting ? "Resetting..." : "Reset Password"}
        </button>

        <p className="text-center text-sm text-gray-500 mt-2">
          <Link href="/login" className="text-[#1b5cb8] font-medium hover:underline">
            Back to log in
          </Link>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequest} className="flex flex-col gap-4">
      <label className="flex flex-col text-sm font-medium text-gray-700">
        Email
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </label>

      {error && (
        <p className="text-red-500 text-sm" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 w-full bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium py-3 rounded-full transition-colors"
      >
        {submitting ? "Sending..." : "Send Reset Code"}
      </button>

      <p className="text-center text-sm text-gray-500 mt-2">
        <Link href="/login" className="text-[#1b5cb8] font-medium hover:underline">
          Back to log in
        </Link>
      </p>
    </form>
  );
}
