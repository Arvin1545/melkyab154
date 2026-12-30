"use client";

import { useState } from "react";
import { Filter, X } from "lucide-react";
import { PROVINCES, DEAL_TYPES, PROPERTY_TYPES } from "@/lib/constants";

export interface Filters {
  dealType: string;
  propertyType: string;
  province: string;
  minPrice: string;
  maxPrice: string;
  minArea: string;
  rooms: string;
}

export const emptyFilters: Filters = {
  dealType: "",
  propertyType: "",
  province: "",
  minPrice: "",
  maxPrice: "",
  minArea: "",
  rooms: "",
};

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function FilterBar({ filters, onChange }: Props) {
  const [open, setOpen] = useState(false);

  const activeCount = Object.values(filters).filter((v) => v !== "").length;

  function update(key: keyof Filters, value: string) {
    onChange({ ...filters, [key]: value });
  }

  function clear() {
    onChange(emptyFilters);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-6">
      {/* دکمه باز کردن فیلتر */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-3 flex items-center justify-between"
      >
        <span className="flex items-center gap-2 font-bold text-slate-700">
          <Filter size={18} className="text-blue-600" />
          فیلترهای پیشرفته
          {activeCount > 0 && (
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
              {activeCount}
            </span>
          )}
        </span>
        <span className="text-slate-400 text-sm">{open ? "بستن" : "باز کردن"}</span>
      </button>

      {/* محتوای فیلتر */}
      {open && (
        <div className="border-t border-slate-100 p-4 space-y-4">
          {/* نوع معامله */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-2">
              نوع معامله
            </label>
            <div className="flex gap-2">
              {DEAL_TYPES.map((d) => (
                <button
                  key={d.value}
                  onClick={() =>
                    update("dealType", filters.dealType === d.value ? "" : d.value)
                  }
                  className={`px-4 py-2 rounded-lg text-sm border transition ${
                    filters.dealType === d.value
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* نوع ملک */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-2">
              نوع ملک
            </label>
            <div className="flex flex-wrap gap-2">
              {PROPERTY_TYPES.map((p) => (
                <button
                  key={p.value}
                  onClick={() =>
                    update("propertyType", filters.propertyType === p.value ? "" : p.value)
                  }
                  className={`px-3 py-1.5 rounded-lg text-sm border transition ${
                    filters.propertyType === p.value
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* استان */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-2">
              استان
            </label>
            <select
              value={filters.province}
              onChange={(e) => update("province", e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm"
            >
              <option value="">همه استان‌ها</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* قیمت */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-2">
                حداقل قیمت (تومان)
              </label>
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => update("minPrice", e.target.value)}
                placeholder="مثلاً ۵۰۰۰۰۰۰۰۰"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-2">
                حداکثر قیمت (تومان)
              </label>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => update("maxPrice", e.target.value)}
                placeholder="مثلاً ۲۰۰۰۰۰۰۰۰۰"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          {/* متراژ و اتاق */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-2">
                حداقل متراژ
              </label>
              <input
                type="number"
                value={filters.minArea}
                onChange={(e) => update("minArea", e.target.value)}
                placeholder="مثلاً ۸۰"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-2">
                تعداد اتاق
              </label>
              <select
                value={filters.rooms}
                onChange={(e) => update("rooms", e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm"
              >
                <option value="">مهم نیست</option>
                <option value="1">۱</option>
                <option value="2">۲</option>
                <option value="3">۳</option>
                <option value="4">۴</option>
                <option value="5">۵+</option>
              </select>
            </div>
          </div>

          {activeCount > 0 && (
            <button
              onClick={clear}
              className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
            >
              <X size={14} />
              پاک کردن فیلترها
            </button>
          )}
        </div>
      )}
    </div>
  );
}
