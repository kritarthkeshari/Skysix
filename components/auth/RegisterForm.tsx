"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { useAuth, AuthUser } from "@/components/auth/AuthProvider";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const next = searchParams.get("next") || "/";

  const [step, setStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const data = await apiFetch<{ ok: boolean; devOtp?: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, phone: phone || undefined, password }),
      });
      setDevOtp(data.devOtp ?? null);
      setStep("otp");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const data = await apiFetch<{ user: AuthUser }>("/api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp }),
      });
      await refresh();
      router.push(data.user.role === "admin" ? "/admin" : next);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't verify your code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "otp") {
    return (
      <form onSubmit={handleVerify} className="flex flex-col gap-4">
        <p className="text-sm text-gray-500">
          Enter the OTP sent to <strong className="text-gray-700">{email}</strong>.
        </p>
        {devOtp && (
          <p className="text-sm bg-blue-50 text-[#1b5cb8] rounded-xl px-3 py-2.5" role="status">
            Dev mode — your OTP is: <strong>{devOtp}</strong>. In production this would be emailed to you.
          </p>
        )}
        <label className="flex flex-col text-sm font-medium text-gray-700">
          OTP
          <input
            required
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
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
          {submitting ? "Verifying..." : "Verify & Continue"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col text-sm font-medium text-gray-700">
        Full Name
        <input
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </label>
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
      <label className="flex flex-col text-sm font-medium text-gray-700">
        Mobile Number
        <input
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputClass}
        />
      </label>
      <div className="flex flex-col text-sm font-medium text-gray-700">
        <label htmlFor="register-password-input">Password</label>
        <div className="relative mt-1.5">
          <input
            id="register-password-input"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
        <span className="text-xs text-gray-400 mt-1 font-normal">At least 8 characters.</span>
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
        {submitting ? "Creating account..." : "Create Account"}
      </button>

      <p className="text-center text-sm text-gray-500 mt-2">
        Already have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-[#1b5cb8] font-medium hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
