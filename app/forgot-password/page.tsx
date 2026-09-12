import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata = { title: "Forgot Password | Skyxis" };

export default function ForgotPasswordPage() {
  return (
    <main className="relative w-full text-white pt-48 pb-24 min-h-screen">
      <div className="w-full max-w-md mx-auto px-4 relative z-20">
        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-sm">
          <h1 className="text-2xl font-medium text-gray-800 mb-1">Reset your password</h1>
          <p className="text-gray-400 text-sm mb-8">We&apos;ll send you a code to reset your password.</p>
          <ForgotPasswordForm />
        </div>
      </div>
    </main>
  );
}
