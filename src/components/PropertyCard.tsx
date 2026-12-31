import Link from "next/link";
import type { Property } from "@/lib/types";
import { MapPin, BedDouble, Ruler, Home } from "lucide-react";
import { DEAL_TYPES, PROPERTY_TYPES } from "@/lib/constants";

export default function PropertyCard({ property }: { property: Property }) {
  const dealLabel =
    DEAL_TYPES.find((d) => d.value === property.deal_type)?.label ?? "";
  const typeLabel =
    PROPERTY_TYPES.find((p) => p.value === property.property_type)?.label ?? "";

  const priceText =
    property.deal_type === "sale"
      ? property.price
        ? `${property.price.toLocaleString("fa-IR")} تومان`
        : "تماس بگیرید"
      : `${property.deposit?.toLocaleString("fa-IR") ?? 0} ودیعه / ${
          property.rent?.toLocaleString("fa-IR") ?? 0
        } اجاره`;

  return (
    <Link
      href={`/property/?id=${property.id}`}
      className="group bg-white rounded-3xl border border-slate-200/70 overflow-hidden hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 transition-all duration-300 block"
    >
      <div className="aspect-video bg-slate-100 relative overflow-hidden">
        {property.images?.[0] ? (
          <img
            src={property.images[0]}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 bg-gradient-to-br from-slate-100 to-slate-200">
            <Home size={48} />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

        <span
          className={`absolute top-3 right-3 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg ${
            property.deal_type === "sale"
              ? "bg-gradient-to-r from-emerald-600 to-teal-600"
              : "bg-gradient-to-r from-amber-500 to-orange-600"
          }`}
        >
          {dealLabel}
        </span>

        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur text-slate-700 text-[10px] font-medium px-2 py-1 rounded-lg">
          {typeLabel}
        </span>
      </div>

      <div className="p-4">
        <h4 className="font-bold text-slate-800 line-clamp-1 mb-2 group-hover:text-emerald-600 transition">
          {property.title}
        </h4>

        <div className="flex items-center gap-1 text-slate-500 text-xs mb-3">
          <MapPin size={13} className="text-emerald-500" />
          <span>
            {property.province}
            {property.city ? `، ${property.city}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-3 text-slate-600 text-xs mb-3 pb-3 border-b border-slate-100">
          <span className="flex items-center gap-1">
            <Ruler size={13} className="text-slate-400" />
            {property.area ?? "—"} متر
          </span>
          <span className="flex items-center gap-1">
            <BedDouble size={13} className="text-slate-400" />
            {property.rooms ?? "—"} خواب
          </span>
        </div>

        <div className="flex items-center justify-between">
          <p className="font-extrabold text-emerald-600 text-sm">{priceText}</p>
          <span className="text-[10px] text-emerald-500 font-bold opacity-0 group-hover:opacity-100 transition">
            مشاهده ←
          </span>
        </div>
      </div>
    </Link>
  );
}
