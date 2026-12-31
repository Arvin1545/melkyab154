"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn, signUp } from "@/lib/auth";
import { LogIn, UserPlus, Mail, Lock, User } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        if (fullName.trim().length < 3) throw new Error("نام را کامل وارد کنید");
        if (password.length < 6) throw new Error("رمز عبور حداقل ۶ کاراکتر");
        const { error } = await signUp(email, password, fullName);
        if (error) throw error;
        router.push("/");
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
        router.push("/");
      }
    } catch (err: any) {
      setError(err.message || "خطایی رخ داد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="text-center mb-6">
          <div className="inline-flex bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-2xl mb-3">
            {mode === "login" ? (
              <LogIn className="text-white" size={28} />
            ) : (
              <UserPlus className="text-white" size={28} />
            )}
          </div>
          <h1 className="text-2xl font-black text-slate-800">
            {mode === "login" ? "ورود به ملکیاب" : "ثبت‌نام در ملکیاب"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {mode === "login" ? "خوش آمدید" : "حساب جدید بسازید"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="relative">
              <User className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="نام و نام خانوادگی"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="email"
              placeholder="ایمیل"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="relative">
            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="password"
              placeholder="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/30 transition disabled:opacity-50"
          >
            {loading ? "در حال ارسال..." : mode === "login" ? "ورود" : "ثبت‌نام"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-4">
          {mode === "login" ? "حساب نداری؟ " : "حساب داری؟ "}
          <button
            onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); }}
            className="text-blue-600 font-bold"
          >
            {mode === "login" ? "ثبت‌نام کن" : "وارد شو"}
          </button>
        </p>

        <Link href="/" className="block text-center text-xs text-slate-400 mt-4">
          ← بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
