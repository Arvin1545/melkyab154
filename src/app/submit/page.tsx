"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/auth";
import AuthModal from "@/components/AuthModal";
import ImageUploader from "@/components/ImageUploader";
import MapPicker from "@/components/MapPicker";
import {
  PROVINCES, DEAL_TYPES, PROPERTY_TYPES, AMENITIES,
} from "@/lib/constants";
import type { DealType, PropertyType } from "@/lib/types";

export default function SubmitPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showAuth, setShowAuth] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dealType, setDealType] = useState<DealType>("sale");
  const [propertyType, setPropertyType] = useState<PropertyType>("apartment");
  const [province, setProvince] = useState<string>(PROVINCES[0]);
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  const [rooms, setRooms] = useState("");
  const [floor, setFloor] = useState("");
  const [buildYear, setBuildYear] = useState("");
  const [price, setPrice] = useState("");
  const [deposit, setDeposit] = useState("");
  const [rent, setRent] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function check() {
      const user = await getCurrentUser();
      if (user) setUserId(user.id);
      setCheckingAuth(false);
    }
    check();
  }, []);

  function toggleAmenity(a: string) {
    setSelectedAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!userId) {
      setShowAuth(true);
      return;
    }

    if (title.trim().length < 5) {
      return setError("عنوان باید حداقل ۵ کاراکتر باشد");
    }
    if (!city.trim()) {
      return setError("نام شهر را وارد کنید");
    }

    setSubmitting(true);

    const { error } = await supabase.from("properties").insert({
      owner_id: userId,
      title: title.trim(),
      description: description.trim() || null,
      deal_type: dealType,
      property_type: propertyType,
      province,
      city: city.trim(),
      district: district.trim() || null,
      area: area ? Number(area) : null,
      rooms: rooms ? Number(rooms) : null,
      floor: floor ? Number(floor) : null,
      build_year: buildYear ? Number(buildYear) : null,
      price: dealType === "sale" && price ? Number(price) : null,
      deposit: dealType === "rent" && deposit ? Number(deposit) : null,
      rent: dealType === "rent" && rent ? Number(rent) : null,
      amenities: selectedAmenities,
      images,
      lat,
      lng,
      status: "pending",
    });

    setSubmitting(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push("/");
    alert("آگهی شما ثبت شد و در انتظار تأیید مدیر است.");
  }

  if (checkingAuth) {
    return <div className="p-12 text-center">در حال بررسی...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <Link href="/" className="text-blue-600 text-sm mb-4 inline-block">
        ← بازگشت
      </Link>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h1 className="text-2xl font-bold mb-1">ثبت آگهی جدید</h1>
        <p className="text-sm text-slate-500 mb-6">
          آگهی شما پس از تأیید مدیر منتشر می‌شود.
        </p>

        {!userId && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-lg mb-4 text-sm">
            برای ثبت آگهی باید وارد حساب کاربری شوید.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">نوع معامله</label>
            <div className="flex gap-3">
              {DEAL_TYPES.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setDealType(d.value)}
                  className={`flex-1 py-2.5 rounded-lg border-2 transition ${
                    dealType === d.value
                      ? "border-blue-600 bg-blue-50 text-blue-700 font-medium"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">نوع ملک</label>
            <div className="flex flex-wrap gap-2">
              {PROPERTY_TYPES.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPropertyType(p.value)}
                  className={`px-4 py-2 rounded-lg border-2 text-sm transition ${
                    propertyType === p.value
                      ? "border-blue-600 bg-blue-50 text-blue-700 font-medium"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">عنوان آگهی *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: آپارتمان ۱۲۰ متری در سعادت‌آباد"
              required
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">توضیحات</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="جزئیات ملک، موقعیت، دسترسی‌ها..."
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-2">استان *</label>
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white"
              >
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">شهر *</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                placeholder="مثلاً خمینی شهر"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">محله</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-sm font-medium mb-2">متراژ</label>
              <input
                type="number"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">اتاق</label>
              <input
                type="number"
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">طبقه</label>
              <input
                type="number"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">سال ساخت</label>
              <input
                type="number"
                value={buildYear}
                onChange={(e) => setBuildYear(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          {dealType === "sale" ? (
            <div>
              <label className="block text-sm font-medium mb-2">قیمت (تومان)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-2">ودیعه (تومان)</label>
                <input
                  type="number"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">اجاره ماهانه (تومان)</label>
                <input
                  type="number"
                  value={rent}
                  onChange={(e) => setRent(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">امکانات</label>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition ${
                    selectedAmenities.includes(a)
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-slate-600 border-slate-300"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              موقعیت دقیق روی نقشه
            </label>
            <MapPicker
              city={city}
              province={province}
              lat={lat}
              lng={lng}
              onChange={(la, ln) => {
                setLat(la);
                setLng(ln);
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">تصاویر</label>
            {userId ? (
              <ImageUploader userId={userId} images={images} onChange={setImages} />
            ) : (
              <p className="text-sm text-slate-500">برای آپلود عکس وارد شوید.</p>
            )}
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "در حال ارسال..." : "ثبت آگهی (در انتظار تأیید)"}
          </button>
        </form>
      </div>

      <AuthModal
        open={showAuth}
        onClose={() => setShowAuth(false)}
        onSuccess={() => {
          setShowAuth(false);
          window.location.reload();
        }}
      />
    </div>
  );
}
