"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn, signUp } from "@/lib/auth";
import { LogIn, UserPlus, Mail, Lock, User, ShieldCheck } from "lucide-react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: string;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string>("");
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const TURNSTILE_SITE_KEY =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

  // بارگذاری اسکریپت Turnstile
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;

    const script = document.createElement("script");
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile && turnstileRef.current) {
        widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          callback: (token: string) => setCaptchaToken(token),
          "expired-callback": () => setCaptchaToken(""),
          "error-callback": () => setCaptchaToken(""),
          theme: "light",
        });
      }
    };
    document.head.appendChild(script);

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
    };
  }, [TURNSTILE_SITE_KEY]);

  // ریست کردن کپچا وقتی mode عوض می‌شه
  useEffect(() => {
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      setCaptchaToken("");
    }
  }, [mode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        if (fullName.trim().length < 3) {
          throw new Error("نام و نام خانوادگی را کامل وارد کنید");
        }
        if (password.length < 6) {
          throw new Error("رمز عبور باید حداقل ۶ کاراکتر باشد");
        }
        if (TURNSTILE_SITE_KEY && !captchaToken) {
          throw new Error("لطفاً تأیید کنید که ربات نیستید");
        }

        const { error } = await signUp(email, password, fullName);
        if (error) throw error;

        setSuccess("ثبت‌نام موفق! در حال ورود...");
        setTimeout(() => {
          router.push("/");
          router.refresh();
        }, 1000);
      } else {
        if (TURNSTILE_SITE_KEY && !captchaToken) {
          throw new Error("لطفاً تأیید کنید که ربات نیستید");
        }

        const { error } = await signIn(email, password);
        if (error) throw error;

        setSuccess("ورود موفق! در حال انتقال...");
        setTimeout(() => {
          router.push("/");
          router.refresh();
        }, 800);
      }
    } catch (err: any) {
      setError(err.message || "خطایی رخ داد");
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
        setCaptchaToken("");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl shadow-blue-500/10 max-w-md w-full p-7">
        <div className="text-center mb-7">
          <div className="inline-flex bg-gradient-to-br from-blue-600 to-indigo-600 p-3.5 rounded-2xl mb-4 shadow-lg shadow-blue-500/30">
            {mode === "login" ? (
              <LogIn className="text-white" size={28} />
            ) : (
              <UserPlus className="text-white" size={28} />
            )}
          </div>
          <h1 className="text-2xl font-black text-slate-800">
            {mode === "login" ? "ورود به ملکیاب" : "ثبت‌نام در ملکیاب"}
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            {mode === "login"
              ? "برای ثبت آگهی و چت وارد شوید"
              : "حساب جدید بسازید و شروع کنید"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="relative">
              <User
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="نام و نام خانوادگی"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
              />
            </div>
          )}

          <div className="relative">
            <Mail
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="email"
              placeholder="ایمیل"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              dir="ltr"
              className="w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition text-left"
            />
          </div>

          <div className="relative">
            <Lock
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="password"
              placeholder="رمز عبور (حداقل ۶ کاراکتر)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              dir="ltr"
              className="w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition text-left"
            />
          </div>

          {/* کپچا Turnstile */}
          {TURNSTILE_SITE_KEY && (
            <div className="flex justify-center">
              <div ref={turnstileRef}></div>
            </div>
          )}

          {!TURNSTILE_SITE_KEY && (
            <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs p-3 rounded-xl flex items-start gap-2">
              <ShieldCheck size={16} className="flex-shrink-0 mt-0.5" />
              <span>
                کپچا هنوز پیکربندی نشده. برای فعال‌سازی، کلید Turnstile را در
                Secrets اضافه کنید.
              </span>
            </div>
          )}

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
              {error}
            </div>
          )}

          {success && (
            <div className="text-sm text-green-700 bg-green-50 p-3 rounded-xl border border-green-100">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/30 transition disabled:opacity-50"
          >
            {loading
              ? "در حال ارسال..."
              : mode === "login"
              ? "ورود"
              : "ثبت‌نام"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-5">
          {mode === "login" ? "حساب نداری؟ " : "حساب داری؟ "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError(null);
              setSuccess(null);
            }}
            className="text-blue-600 font-bold hover:underline"
          >
            {mode === "login" ? "ثبت‌نام کن" : "وارد شو"}
          </button>
        </p>

        <Link
          href="/"
          className="block text-center text-xs text-slate-400 mt-5 hover:text-blue-600 transition"
        >
          ← بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
