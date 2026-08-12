import { Suspense } from "react";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = { title: "Create Account | Skyxis" };

export default function RegisterPage() {
  return (
    <main className="relative w-full text-white pt-48 pb-24 min-h-screen">
      <div className="w-full max-w-md mx-auto px-4 relative z-20">
        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-sm">
          <h1 className="text-2xl font-medium text-gray-800 mb-1">Create your account</h1>
          <p className="text-gray-400 text-sm mb-8">Join Skyxis for faster checkout and order tracking.</p>
          <Suspense>
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
