import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Log In | Skyxis" };

export default function LoginPage() {
  return (
    <main className="relative w-full text-white pt-48 pb-24 min-h-screen">
      <div className="w-full max-w-md mx-auto px-4 relative z-20">
        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-sm">
          <h1 className="text-2xl font-medium text-gray-800 mb-1">Welcome back</h1>
          <p className="text-gray-400 text-sm mb-8">Log in to your Skyxis account.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
