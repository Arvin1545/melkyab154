"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getCurrentUser, getProfile } from "@/lib/auth";
import AuthModal from "@/components/AuthModal";
import ChatBox from "@/components/ChatBox";
import type { Property } from "@/lib/types";
import { Check, X, Eye, MapPin, Users, Shield, MessageCircle, Plus } from "lucide-react";

export default function AdminPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected">("pending");
  const [loading, setLoading] = useState(false);
  const [visitCount, setVisitCount] = useState<number>(0);
  const [chatTarget, setChatTarget] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    async function init() {
      const user = await getCurrentUser();
      if (user) {
        setUserId(user.id);
        const profile = await getProfile(user.id);
        const userRole = profile?.role ?? "user";
        setRole(userRole);

        if (userRole === "admin") {
          await supabase.from("admin_visits").insert({ user_id: user.id });
          const { count } = await supabase
            .from("admin_visits")
            .select("*", { count: "exact", head: true });
          if (count !== null) setVisitCount(count);
        }
      }
      setChecking(false);
    }
    init();
  }, []);

  useEffect(() => {
    if (role === "admin") loadProperties();
  }, [role, filter]);

  async function loadProperties() {
    setLoading(true);
    const { data } = await supabase
      .from("properties")
      .select("*")
      .eq("status", filter)
      .order("created_at", { ascending: false });
    if (data) setProperties(data as Property[]);
    setLoading(false);
  }

  async function approve(id: string) {
    const { error } = await supabase
      .from("properties")
      .update({ status: "approved", reject_reason: null })
      .eq("id", id);
    if (error) return alert(error.message);

    if (userId) {
      await supabase.from("admin_logs").insert({
        admin_id: userId,
        property_id: id,
        action: "approve",
      });
    }
    loadProperties();
  }

  async function reject(id: string) {
    const reason = prompt("دلیل رد آگهی را وارد کنید:");
    if (!reason) return;

    const { error } = await supabase
      .from("properties")
      .update({ status: "rejected", reject_reason: reason })
      .eq("id", id);
    if (error) return alert(error.message);

    if (userId) {
      await supabase.from("admin_logs").insert({
        admin_id: userId,
        property_id: id,
        action: "reject",
        note: reason,
      });
    }
    loadProperties();
  }

  async function startChatWithOwner(ownerId: string) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", ownerId)
      .single();
    setChatTarget({
      id: ownerId,
      name: data?.full_name || "کاربر",
    });
  }

  if (checking) return <div className="p-12 text-center">در حال بررسی...</div>;

  if (!userId) {
    return (
      <div className="max-w-md mx-auto p-6 mt-12 text-center bg-white rounded-xl border">
        <h1 className="text-xl font-bold mb-2">پنل مدیریت</h1>
        <p className="text-slate-500 mb-4">برای دسترسی وارد شوید.</p>
        <button
          onClick={() => setShowAuth(true)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg"
        >
          ورود
        </button>
        <AuthModal
          open={showAuth}
          onClose={() => setShowAuth(false)}
          onSuccess={() => window.location.reload()}
        />
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="max-w-md mx-auto p-6 mt-12 text-center bg-white rounded-xl border">
        <h1 className="text-xl font-bold mb-2">دسترسی غیرمجاز</h1>
        <p className="text-slate-500 mb-4">شما دسترسی به پنل مدیریت ندارید.</p>
        <Link href="/" className="text-blue-600">بازگشت به صفحه اصلی</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">پنل مدیریت</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/submit/"
            className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium flex items-center gap-1"
          >
            <Plus size={16} /> ثبت آگهی
          </Link>
          <Link href="/" className="text-blue-600 text-sm">← بازگشت</Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex items-center gap-3">
        <div className="bg-blue-50 p-2.5 rounded-lg">
          <Users className="text-blue-600" size={22} />
        </div>
        <div>
          <p className="text-xs text-slate-500">تعداد ورود به پنل مدیریت</p>
          <p className="text-lg font-bold text-slate-800">{visitCount}</p>
        </div>
        <div className="mr-auto">
          <span className="inline-flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
            <Shield size={12} /> فقط مدیران
          </span>
        </div>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {(["pending", "approved", "rejected"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === f
                ? "bg-blue-600 text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            {f === "pending" && "در انتظار"}
            {f === "approved" && "تأییدشده"}
            {f === "rejected" && "ردشده"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">در حال بارگذاری...</div>
      ) : properties.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border text-slate-500">
          آگهی‌ای در این وضعیت وجود ندارد.
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4 flex gap-4">
              <div className="w-24 h-24 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0">
                {p.images?.[0] && (
                  <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 truncate">{p.title}</h3>
                <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin size={14} />
                  {p.province}، {p.city}
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  {p.area ?? "—"} متر • {p.rooms ?? "—"} خواب
                </p>
                {p.reject_reason && (
                  <p className="text-xs text-red-600 mt-1">دلیل رد: {p.reject_reason}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Link
                  href={`/property/?id=${p.id}`}
                  className="px-3 py-1.5 text-xs bg-slate-100 rounded-lg flex items-center gap-1 text-slate-600"
                >
                  <Eye size={14} /> مشاهده
                </Link>

                <button
                  onClick={() => startChatWithOwner(p.owner_id)}
                  className="px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-lg flex items-center gap-1"
                >
                  <MessageCircle size={14} /> چت
                </button>

                {filter === "pending" && (
                  <>
                    <button
                      onClick={() => approve(p.id)}
                      className="px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg flex items-center gap-1"
                    >
                      <Check size={14} /> تأیید
                    </button>
                    <button
                      onClick={() => reject(p.id)}
                      className="px-3 py-1.5 text-xs bg-red-600 text-white rounded-lg flex items-center gap-1"
                    >
                      <X size={14} /> رد
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {chatTarget && userId && (
        <ChatBox
          userId={userId}
          otherId={chatTarget.id}
          otherName={chatTarget.name}
          open={true}
          onClose={() => setChatTarget(null)}
        />
      )}
    </div>
  );
}
