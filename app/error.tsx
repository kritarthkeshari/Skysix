"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service if needed
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <h2 className="text-3xl font-serif text-[#1b5cb8] mb-4">Something went wrong!</h2>
      <p className="text-gray-600 mb-8 max-w-md">
        We've encountered an unexpected error. If the problem persists, please check that your environment variables (like database connections) are configured correctly.
      </p>
      {error.digest && (
        <p className="text-sm text-gray-400 mb-8 font-mono">
          Error Digest: {error.digest}
        </p>
      )}
      <div className="flex gap-4">
        <button
          onClick={() => reset()}
          className="bg-[#3b82f6] hover:bg-[#1b5cb8] text-white px-6 py-2 rounded-full transition-colors"
        >
          Try again
        </button>
        <Link
          href="/"
          className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-6 py-2 rounded-full transition-colors"
        >
          Go to Homepage
        </Link>
      </div>
    </div>
  );
}
