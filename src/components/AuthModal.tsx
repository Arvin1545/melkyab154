"use client";

import { useState } from "react";
import { signIn, signUp } from "@/lib/auth";
import { X, Mail, Lock, User } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthModal({ open, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        if (fullName.trim().length < 3) {
          throw new Error("نام و نام خانوادگی را کامل وارد کنید");
        }
        if (password.length < 6) {
          throw new Error("رمز عبور باید حداقل ۶ کاراکتر باشد");
        }
        const { error } = await signUp(email, password, fullName);
        if (error) throw error;
        setError("ثبت‌نام موفق! لطفاً ایمیل خود را تأیید کنید.");
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || "خطایی رخ داد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 text-slate-400 hover:text-slate-600"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-slate-800 mb-1">
          {mode === "login" ? "ورود به حساب" : "ثبت‌نام"}
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          {mode === "login"
            ? "برای ثبت آگهی وارد شوید"
            : "حساب کاربری جدید بسازید"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="relative">
              <User
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="نام و نام خانوادگی"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full pr-10 pl-4 py-2.5 rounded-lg border border-slate-300 focus:border-blue-500 focus:outline-none"
              />
            </div>
          )}

          <div className="relative">
            <Mail
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="email"
              placeholder="ایمیل"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pr-10 pl-4 py-2.5 rounded-lg border border-slate-300 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="relative">
            <Lock
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="password"
              placeholder="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pr-10 pl-4 py-2.5 rounded-lg border border-slate-300 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "در حال ارسال..." : mode === "login" ? "ورود" : "ثبت‌نام"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-4">
          {mode === "login" ? "حساب نداری؟ " : "حساب داری؟ "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError(null);
            }}
            className="text-blue-600 font-medium"
          >
            {mode === "login" ? "ثبت‌نام کن" : "وارد شو"}
          </button>
        </p>
      </div>
    </div>
  );
}
