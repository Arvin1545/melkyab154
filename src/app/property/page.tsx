"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/auth";
import type { Property } from "@/lib/types";
import {
  MapPin, BedDouble, Ruler, Home, Phone, Calendar, MessageCircle, Shield,
} from "lucide-react";
import { DEAL_TYPES, PROPERTY_TYPES } from "@/lib/constants";
import ChatBox from "@/components/ChatBox";

const MapDisplay = dynamic(() => import("@/components/MapDisplay"), {
  ssr: false,
});

function PropertyDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [ownerName, setOwnerName] = useState<string>("آگهی‌دهنده");
  const [adminId, setAdminId] = useState<string | null>(null);
  const [chatTarget, setChatTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    async function load() {
      const user = await getCurrentUser();
      if (user) setUserId(user.id);

      if (!id) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .eq("status", "approved")
        .single();

      if (data) {
        const p = data as Property;
        setProperty(p);

        // نام صاحب آگهی
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", p.owner_id)
          .single();

        if (profile?.full_name) setOwnerName(profile.full_name);

        // آیدی مدیر
        const { data: admin } = await supabase.rpc("get_admin_id");
        if (admin) setAdminId(admin as string);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <div className="p-12 text-center">در حال بارگذاری...</div>;
  if (!property)
    return (
      <div className="p-12 text-center text-slate-500">
        آگهی مورد نظر یافت نشد یا هنوز تأیید نشده.
      </div>
    );

  const dealLabel =
    DEAL_TYPES.find((d) => d.value === property.deal_type)?.label ?? "";
  const typeLabel =
    PROPERTY_TYPES.find((p) => p.value === property.property_type)?.label ?? "";

  return (
    <div className="max-w-4xl mx-auto p-4">
      <Link href="/" className="text-blue-600 text-sm mb-4 inline-block">
        ← بازگشت به لیست
      </Link>

      <div className="bg-white rounded-xl overflow-hidden border border-slate-200">
        <div className="aspect-video bg-slate-100">
          {property.images?.[0] ? (
            <img
              src={property.images[0]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300">
              <Home size={64} />
            </div>
          )}
        </div>

        <div className="p-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
              {dealLabel}
            </span>
            <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded">
              {typeLabel}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800 mb-4">
            {property.title}
          </h1>

          <div className="flex items-center gap-1 text-slate-500 mb-6">
            <MapPin size={16} />
            <span>
              {property.province}، {property.city}
              {property.district ? `، ${property.district}` : ""}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <Ruler className="mx-auto text-blue-600 mb-1" size={20} />
              <p className="text-xs text-slate-500">متراژ</p>
              <p className="font-bold text-slate-800">{property.area ?? "—"} متر</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <BedDouble className="mx-auto text-blue-600 mb-1" size={20} />
              <p className="text-xs text-slate-500">اتاق خواب</p>
              <p className="font-bold text-slate-800">{property.rooms ?? "—"}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <Home className="mx-auto text-blue-600 mb-1" size={20} />
              <p className="text-xs text-slate-500">طبقه</p>
              <p className="font-bold text-slate-800">{property.floor ?? "—"}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <Calendar className="mx-auto text-blue-600 mb-1" size={20} />
              <p className="text-xs text-slate-500">سال ساخت</p>
              <p className="font-bold text-slate-800">{property.build_year ?? "—"}</p>
            </div>
          </div>

          {property.description && (
            <div className="mb-6">
              <h2 className="font-bold text-slate-800 mb-2">توضیحات</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>
          )}

          {property.amenities?.length > 0 && (
            <div className="mb-6">
              <h2 className="font-bold text-slate-800 mb-2">امکانات</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span
                    key={a}
                    className="bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {property.lat && property.lng && (
            <div className="mb-6">
              <h2 className="font-bold text-slate-800 mb-2">موقعیت روی نقشه</h2>
              <MapDisplay lat={property.lat} lng={property.lng} />
            </div>
          )}

          <div className="bg-blue-50 rounded-xl p-4 mb-6">
            {property.deal_type === "sale" ? (
              <p className="text-2xl font-bold text-blue-700">
                {property.price?.toLocaleString("fa-IR")} تومان
              </p>
            ) : (
              <div className="flex gap-6">
                <div>
                  <p className="text-xs text-blue-600">ودیعه</p>
                  <p className="text-lg font-bold text-blue-700">
                    {property.deposit?.toLocaleString("fa-IR") ?? 0} تومان
                  </p>
                </div>
                <div>
                  <p className="text-xs text-blue-600">اجاره ماهانه</p>
                  <p className="text-lg font-bold text-blue-700">
                    {property.rent?.toLocaleString("fa-IR") ?? 0} تومان
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* دکمه‌های تماس و چت */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <button className="w-full bg-green-600 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-green-700">
              <Phone size={20} />
              تماس با آگهی‌دهنده
            </button>

            <button
              onClick={() => {
                if (!userId) return alert("لطفاً ابتدا وارد حساب خود شوید");
                if (userId === property.owner_id)
                  return alert("این آگهی متعلق به خود شماست");
                setChatTarget({ id: property.owner_id, name: ownerName });
              }}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-blue-700"
            >
              <MessageCircle size={20} />
              چت با آگهی‌دهنده
            </button>
          </div>

          {adminId && (
            <button
              onClick={() => {
                if (!userId) return alert("لطفاً ابتدا وارد حساب خود شوید");
                setChatTarget({ id: adminId, name: "مدیر ملکیاب" });
              }}
              className="w-full bg-slate-100 text-slate-700 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-slate-200 transition text-sm"
            >
              <Shield size={18} />
              چت با مدیر پشتیبانی
            </button>
          )}
        </div>
      </div>

      {chatTarget && userId && (
        <ChatBox
          userId={userId}
          otherId={chatTarget.id}
          otherName={chatTarget.name}
          propertyId={property.id}
          open={true}
          onClose={() => setChatTarget(null)}
        />
      )}
    </div>
  );
}

export default function PropertyPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">در حال بارگذاری...</div>}>
      <PropertyDetailContent />
    </Suspense>
  );
}
