"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getCurrentUser, getProfile } from "@/lib/auth";
import type { Property } from "@/lib/types";
import PropertyCard from "@/components/PropertyCard";
import { Search, MapPin, Plus, Shield, Building2, TrendingUp } from "lucide-react";

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false); // پیش‌فرض: مخفی
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        // ۱. دریافت آگهی‌های تأییدشده
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .limit(20);

        if (!error && data) setProperties(data as Property[]);

        // ۲. بررسی مدیر بودن کاربر
        const user = await getCurrentUser();
        if (user) {
          const profile = await getProfile(user.id);
          const admin = profile?.role === "admin";
          setIsAdmin(admin);

          if (admin) {
            // فقط اگه مدیر بود، تعداد ورودها رو بگیر
            const { count } = await supabase
              .from("admin_visits")
              .select("*", { count: "exact", head: true });

            if (count !== null && count < 3) {
              setShowAdmin(true); // کمتر از ۳ ورود → دکمه نمایش داده بشه
            } else {
              setShowAdmin(false); // ۳ ورود یا بیشتر → مخفی
            }
          }
        }
      } catch (e) {
        console.error("خطا در دریافت داده‌ها:", e);
      }
      setLoading(false);
    }
    load();
  }, []);

  return (
    <main className="flex-1 bg-slate-50">
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200/80 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl group-hover:scale-105 transition">
              <MapPin className="text-white" size={22} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-800 leading-none">ملکیاب</h1>
              <p className="text-[10px] text-slate-400 mt-0.5">سامانه هوشمند املاک</p>
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/submit/"
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-blue-500/30 transition flex items-center gap-1.5"
            >
              <Plus size={16} />
              ثبت آگهی
            </Link>
            {isAdmin && showAdmin && (
              <Link
                href="/admin/"
                className="px-3 py-2 text-slate-500 text-sm font-medium hover:text-blue-600 hover:bg-blue-50 rounded-xl transition flex items-center gap-1.5"
              >
                <Shield size={16} />
                مدیریت
              </Link>
            )}
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 py-14">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-blue-300 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-6xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs px-3 py-1.5 rounded-full mb-4">
            <TrendingUp size={14} />
            پوشش سراسری در تمام ایران
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3">
            ملک مورد نظرت رو پیدا کن
          </h2>
          <p className="text-blue-100 mb-7 text-sm">
            هزاران آگهی فروش، اجاره و رهن در سراسر کشور
          </p>

          <div className="max-w-2xl mx-auto relative">
            <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-2 flex items-center gap-2">
              <Search className="text-slate-400 mr-2 flex-shrink-0" size={20} />
              <input
                type="text"
                placeholder="جستجو در شهر، محله یا عنوان..."
                className="flex-1 py-2.5 bg-transparent focus:outline-none text-slate-700 placeholder:text-slate-400 text-sm"
              />
              <button className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition">
                جستجو
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Building2 className="text-blue-600" size={22} />
            <h3 className="text-xl font-extrabold text-slate-800">جدیدترین آگهی‌ها</h3>
          </div>
          {!loading && properties.length > 0 && (
            <span className="text-xs text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full">
              {properties.length} آگهی
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-200 animate-pulse">
                <div className="aspect-video bg-slate-200"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                  <div className="h-3 bg-slate-200 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="inline-flex bg-blue-50 p-4 rounded-2xl mb-4">
              <Building2 className="text-blue-600" size={36} />
            </div>
            <h4 className="text-lg font-bold text-slate-800 mb-2">
              هنوز آگهی تأییدشده‌ای وجود ندارد
            </h4>
            <p className="text-slate-500 text-sm mb-5">
              اولین نفری باش که ملکش را ثبت می‌کند
            </p>
            <Link
              href="/submit/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/30 transition"
            >
              <Plus size={18} />
              ثبت اولین آگهی
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>

      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-xs text-slate-400">
          © ۱۴۰۴ ملکیاب — سامانه آگهی املاک | ساخته‌شده با ❤️
        </div>
      </footer>
    </main>
  );
}
