"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { useAuth, AuthUser } from "@/components/auth/AuthProvider";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const next = searchParams.get("next") || "/";
  const resetSuccess = searchParams.get("reset") === "success";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const data = await apiFetch<{ user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      await refresh();
      router.push(data.user.role === "admin" ? "/admin" : next);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't log in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {resetSuccess && (
        <p className="text-green-600 text-sm bg-green-50 rounded-xl px-3 py-2.5" role="status">
          Password reset successful. Please log in with your new password.
        </p>
      )}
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
      <div className="flex flex-col text-sm font-medium text-gray-700">
        <label htmlFor="password-input">Password</label>
        <div className="relative mt-1.5">
          <input
            id="password-input"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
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
      </div>
      <div className="flex justify-end -mt-2">
        <Link href="/forgot-password" className="text-xs font-medium text-[#1b5cb8] hover:underline">
          Forgot password?
        </Link>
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
        {submitting ? "Logging in..." : "Log In"}
      </button>

      <p className="text-center text-sm text-gray-500 mt-2">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register?next=${encodeURIComponent(next)}`}
          className="text-[#1b5cb8] font-medium hover:underline"
        >
          Register
        </Link>
      </p>
    </form>
  );
}
