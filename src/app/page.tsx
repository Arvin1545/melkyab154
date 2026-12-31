"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Property } from "@/lib/types";
import PropertyCard from "@/components/PropertyCard";
import FilterBar, { Filters, emptyFilters } from "@/components/FilterBar";
import UserMenu from "@/components/UserMenu";
import {
  Search, MapPin, Plus, Shield, Building2, TrendingUp,
  Home, Star, Users, MessageCircle, Sparkles,
} from "lucide-react";

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(true);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .limit(100);

        if (!error && data) setProperties(data as Property[]);

        const { data: adminCount } = await supabase.rpc("get_admin_count");
        if (typeof adminCount === "number" && adminCount >= 3) {
          setShowAdmin(false);
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (filters.dealType && p.deal_type !== filters.dealType) return false;
      if (filters.propertyType && p.property_type !== filters.propertyType) return false;
      if (filters.province && p.province !== filters.province) return false;
      if (filters.minPrice && (p.price ?? 0) < Number(filters.minPrice)) return false;
      if (filters.maxPrice && (p.price ?? 0) > Number(filters.maxPrice)) return false;
      if (filters.minArea && (p.area ?? 0) < Number(filters.minArea)) return false;
      if (filters.rooms && (p.rooms ?? 0) < Number(filters.rooms)) return false;

      if (searchQuery) {
        const q = searchQuery.trim().toLowerCase();
        const haystack = `${p.title} ${p.city} ${p.district ?? ""} ${p.province}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [properties, filters, searchQuery]);

  return (
    <main className="flex-1 bg-gradient-to-b from-emerald-50/40 via-white to-amber-50/30">
      {/* هدر */}
      <header className="bg-white/85 backdrop-blur-xl border-b border-emerald-100/60 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-2 rounded-2xl shadow-lg shadow-emerald-500/30 group-hover:scale-105 group-hover:rotate-3 transition">
              <MapPin className="text-white" size={22} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-transparent leading-none">
                ملکیاب
              </h1>
              <p className="text-[10px] text-slate-400 mt-0.5">سامانه هوشمند املاک</p>
            </div>
          </Link>

          <nav className="flex items-center gap-1.5 flex-wrap justify-end">
            <Link
              href="/messages/"
              className="px-3 py-2 text-slate-500 text-sm font-medium hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition flex items-center gap-1.5"
            >
              <MessageCircle size={16} />
              پیام‌ها
            </Link>

            <UserMenu />

            <Link
              href="/submit/"
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-emerald-500/40 transition flex items-center gap-1.5"
            >
              <Plus size={16} />
              ثبت آگهی
            </Link>

            {showAdmin && (
              <Link
                href="/admin/"
                className="px-3 py-2 text-slate-500 text-sm font-medium hover:text-amber-600 hover:bg-amber-50 rounded-xl transition flex items-center gap-1.5"
              >
                <Shield size={16} />
                مدیریت
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-800">
          <div className="absolute top-10 right-10 w-96 h-96 bg-emerald-400/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-10 w-80 h-80 bg-cyan-400/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-amber-300/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-6xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs px-4 py-2 rounded-full mb-6">
            <Sparkles size={14} className="text-amber-300" />
            پوشش سراسری در تمام ایران
            <span className="w-1.5 h-1.5 bg-amber-300 rounded-full animate-pulse"></span>
          </div>

          <h2 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
            ملک مورد نظرت رو
            <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent"> پیدا کن</span>
          </h2>
          <p className="text-emerald-100 mb-10 text-base max-w-xl mx-auto">
            هزاران آگهی فروش، اجاره و رهن در سراسر کشور
          </p>

          <div className="max-w-2xl mx-auto">
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl shadow-emerald-900/30 p-2 flex items-center gap-2">
              <Search className="text-emerald-500 mr-2 flex-shrink-0" size={22} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در شهر، محله یا عنوان..."
                className="flex-1 py-3 bg-transparent focus:outline-none text-slate-700 placeholder:text-slate-400 text-base"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mt-10">
            <div className="bg-white/10 backdrop-blur-md border border-white/25 rounded-2xl p-3">
              <p className="text-2xl font-black text-white">{properties.length || "۰"}</p>
              <p className="text-[11px] text-emerald-100">آگهی فعال</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/25 rounded-2xl p-3">
              <p className="text-2xl font-black text-white">۳۱</p>
              <p className="text-[11px] text-emerald-100">استان</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/25 rounded-2xl p-3">
              <p className="text-2xl font-black text-white">۲۴/۷</p>
              <p className="text-[11px] text-emerald-100">پشتیبانی</p>
            </div>
          </div>
        </div>
      </section>

      {/* لیست آگهی‌ها */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="text-emerald-600" size={24} />
              <h3 className="text-2xl font-black text-slate-800">جدیدترین آگهی‌ها</h3>
            </div>
            <p className="text-sm text-slate-500">تازه‌ترین ملک‌های ثبت‌شده در ملکیاب</p>
          </div>
          {!loading && (
            <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full font-medium">
              {filtered.length} از {properties.length} آگهی
            </span>
          )}
        </div>

        <FilterBar filters={filters} onChange={setFilters} />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl overflow-hidden border border-slate-200 animate-pulse">
                <div className="aspect-video bg-slate-200"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
            <div className="inline-flex bg-gradient-to-br from-emerald-50 to-teal-50 p-5 rounded-3xl mb-4">
              <Home className="text-emerald-600" size={48} />
            </div>
            <h4 className="text-xl font-bold text-slate-800 mb-2">
              {properties.length === 0
                ? "هنوز آگهی تأییدشده‌ای وجود ندارد"
                : "آگهی‌ای با این فیلترها پیدا نشد"}
            </h4>
            <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">
              {properties.length === 0
                ? "اولین نفری باش که ملکش را در ملکیاب ثبت می‌کند"
                : "فیلترها را تغییر بده یا پاکشان کن"}
            </p>
            {properties.length === 0 && (
              <Link
                href="/submit/"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl font-bold hover:shadow-xl hover:shadow-emerald-500/30 transition"
              >
                <Plus size={18} />
                ثبت اولین آگهی
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>

      {/* بخش مزایا */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-6xl mx-auto px-4">
          <h3 className="text-2xl font-black text-slate-800 text-center mb-10">
            چرا ملکیاب؟
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100">
              <div className="inline-flex bg-gradient-to-br from-emerald-600 to-teal-600 p-3 rounded-2xl mb-4 shadow-lg shadow-emerald-500/20">
                <Shield className="text-white" size={24} />
              </div>
              <h4 className="font-bold text-slate-800 mb-2">آگهی‌های تأییدشده</h4>
              <p className="text-sm text-slate-500">تمام آگهی‌ها قبل از انتشار بررسی می‌شوند</p>
            </div>
            <div className="text-center p-6 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100">
              <div className="inline-flex bg-gradient-to-br from-amber-500 to-orange-600 p-3 rounded-2xl mb-4 shadow-lg shadow-amber-500/20">
                <Users className="text-white" size={24} />
              </div>
              <h4 className="font-bold text-slate-800 mb-2">پوشش سراسری</h4>
              <p className="text-sm text-slate-500">آگهی‌ها از تمام ۳۱ استان ایران</p>
            </div>
            <div className="text-center p-6 rounded-3xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100">
              <div className="inline-flex bg-gradient-to-br from-purple-600 to-pink-600 p-3 rounded-2xl mb-4 shadow-lg shadow-purple-500/20">
                <Star className="text-white" size={24} />
              </div>
              <h4 className="font-bold text-slate-800 mb-2">سریع و رایگان</h4>
              <p className="text-sm text-slate-500">ثبت آگهی در چند دقیقه، کاملاً رایگان</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-xs text-slate-400">
          © ۱۴۰۵ ملکیاب — سامانه آگهی املاک
        </div>
      </footer>
    </main>
  );
}
