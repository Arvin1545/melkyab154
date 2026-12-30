"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Property } from "@/lib/types";
import PropertyCard from "@/components/PropertyCard";
import { Search, MapPin, Plus } from "lucide-react";

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .limit(20);

        if (!error && data) setProperties(data as Property[]);
      } catch (e) {
        console.error("خطا در دریافت آگهی‌ها:", e);
      }
      setLoading(false);
    }
    load();
  }, []);

  return (
    <main className="flex-1">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <MapPin className="text-blue-600" size={28} />
            <h1 className="text-2xl font-bold text-slate-800">ملکیاب</h1>
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              href="/submit/"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition flex items-center gap-1"
            >
              <Plus size={16} />
              ثبت آگهی
            </Link>
            <Link
              href="/admin/"
              className="px-4 py-2 text-slate-600 text-sm hover:text-slate-900"
            >
              مدیریت
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-gradient-to-b from-blue-50 to-white py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-slate-800 mb-2">
            ملک مورد نظرت رو پیدا کن
          </h2>
          <p className="text-slate-500 mb-6">
            هزاران آگهی فروش، اجاره و رهن در سراسر ایران
          </p>
          <div className="max-w-xl mx-auto relative">
            <Search
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />
            <input
              type="text"
              placeholder="جستجو در شهر، محله یا عنوان..."
              className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-8">
        <h3 className="text-xl font-bold text-slate-800 mb-4">
          جدیدترین آگهی‌ها
        </h3>

        {loading ? (
          <div className="text-center py-12 text-slate-500">در حال بارگذاری...</div>
        ) : properties.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
            <p className="text-slate-500">هنوز آگهی تأییدشده‌ای وجود ندارد.</p>
            <Link
              href="/submit/"
              className="inline-block mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg"
            >
              اولین آگهی را ثبت کن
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
    </main>
  );
}
