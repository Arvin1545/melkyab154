"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { signIn, signUp } from "@/lib/auth";
import { LogIn, UserPlus, Mail, Lock, User, KeyRound, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup" | "otp" | "verify">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        if (fullName.trim().length < 3) throw new Error("نام را کامل وارد کنید");
        if (password.length < 6) throw new Error("رمز عبور حداقل ۶ کاراکتر");

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;

        if (data.session) {
          setSuccess("ثبت‌نام موفق!");
          setTimeout(() => { router.push("/"); router.refresh(); }, 800);
        } else {
          setMode("verify");
          setSuccess("کد ۶ رقمی به ایمیل شما ارسال شد. لطفاً وارد کنید:");
        }
      } else if (mode === "verify") {
        const { data, error } = await supabase.auth.verifyOtp({
          email,
          token: otp,
          type: "signup",
        });
        if (error) throw error;
        if (data.session) {
          setSuccess("ایمیل تأیید شد! در حال ورود...");
          setTimeout(() => { router.push("/"); router.refresh(); }, 800);
        } else {
          throw new Error("کد نامعتبر است");
        }
      } else if (mode === "login") {
        const { error } = await signIn(email, password);
        if (error) throw error;
        setSuccess("ورود موفق!");
        setTimeout(() => { router.push("/"); router.refresh(); }, 800);
      } else if (mode === "otp") {
        const { error } = await supabase.auth.signInWithOtp({ email });
        if (error) throw error;
        setSuccess("کد ۶ رقمی به ایمیل شما ارسال شد");
        setMode("verify");
      }
    } catch (err: any) {
      let msg = "خطایی رخ داد";
      if (err?.message) msg = err.message;
      else if (typeof err === "string") msg = err;
      else if (err && typeof err === "object") {
        msg = err.error_description || err.msg || err.error || JSON.stringify(err);
      }
      if (msg === "{}" || msg === "{} ") msg = "خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-amber-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-7 border border-emerald-100">
        <div className="text-center mb-6">
          <div className="inline-flex bg-gradient-to-br from-emerald-600 to-teal-600 p-3.5 rounded-2xl mb-4 shadow-lg shadow-emerald-500/30">
            {mode === "signup" ? <UserPlus className="text-white" size={28} /> : <LogIn className="text-white" size={28} />}
          </div>
          <h1 className="text-2xl font-black text-slate-800">
            {mode === "signup" ? "ثبت‌نام در ملکیاب" : mode === "verify" ? "تأیید ایمیل" : mode === "otp" ? "ورود با کد" : "ورود به ملکیاب"}
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            {mode === "verify" ? "کد ۶ رقمی که به ایمیل شما آمده را اینجا وارد کنید" : "سامانه هوشمند آگهی املاک"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="relative">
              <User className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" placeholder="نام و نام خانوادگی" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none" />
            </div>
          )}

          {mode !== "verify" && (
            <div className="relative">
              <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="email" placeholder="ایمیل" value={email} onChange={(e) => setEmail(e.target.value)} required dir="ltr" className="w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-left" />
            </div>
          )}

          {mode === "verify" && (
            <div className="relative">
              <KeyRound className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" placeholder="کد ۶ رقمی" value={otp} onChange={(e) => setOtp(e.target.value)} required dir="ltr" maxLength={6} className="w-full pr-11 pl-4 py-3.5 rounded-xl border border-emerald-300 focus:border-emerald-500 focus:outline-none text-center tracking-widest text-lg" />
            </div>
          )}

          {(mode === "login" || mode === "signup") && (
            <div className="relative">
              <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="password" placeholder="رمز عبور (حداقل ۶ کاراکتر)" value={password} onChange={(e) => setPassword(e.target.value)} required dir="ltr" className="w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-left" />
            </div>
          )}

          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">{error}</div>}
          {success && <div className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-100 flex items-center gap-2"><CheckCircle2 size={16} />{success}</div>}

          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3.5 rounded-xl font-bold hover:shadow-lg hover:shadow-emerald-500/30 transition disabled:opacity-50">
            {loading ? "در حال ارسال..." : mode === "verify" ? "تأیید کد" : mode === "signup" ? "ثبت‌نام" : "ورود"}
          </button>
        </form>

        <div className="text-center text-sm text-slate-500 mt-5 space-y-2">
          {mode === "login" && (
            <>
              <button onClick={() => { setMode("otp"); setError(null); setSuccess(null); }} className="text-emerald-600 font-bold block w-full">ورود با کد یکبارمصرف</button>
              <p>حساب نداری؟ <button onClick={() => { setMode("signup"); setError(null); setSuccess(null); }} className="text-emerald-600 font-bold">ثبت‌نام کن</button></p>
            </>
          )}
          {mode === "signup" && (
            <p>حساب داری؟ <button onClick={() => { setMode("login"); setError(null); setSuccess(null); }} className="text-emerald-600 font-bold">وارد شو</button></p>
          )}
          {(mode === "verify" || mode === "otp") && (
            <button onClick={() => { setMode("login"); setError(null); setSuccess(null); }} className="text-emerald-600 font-bold">بازگشت به ورود</button>
          )}
        </div>

        <Link href="/" className="block text-center text-xs text-slate-400 mt-5">← بازگشت به صفحه اصلی</Link>
      </div>
    </div>
  );
}
