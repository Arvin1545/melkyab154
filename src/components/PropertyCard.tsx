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
    <a
      href={`/property/?id=${property.id}`}
      className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow block"
    >
      {/* تصویر */}
      <div className="aspect-video bg-slate-100 relative">
        {property.images?.[0] ? (
          <img
            src={property.images[0]}
            alt={property.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <Home size={48} />
          </div>
        )}
        <span className="absolute top-3 right-3 bg-blue-600 text-white text-xs px-2 py-1 rounded-md">
          {dealLabel}
        </span>
      </div>

      {/* محتوا */}
      <div className="p-4">
        <h4 className="font-bold text-slate-800 line-clamp-1 mb-2">
          {property.title}
        </h4>
        <div className="flex items-center gap-1 text-slate-500 text-sm mb-3">
          <MapPin size={14} />
          <span>
            {property.province}
            {property.city ? `، ${property.city}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-4 text-slate-600 text-sm mb-3">
          <span className="flex items-center gap-1">
            <Ruler size={14} />
            {property.area ?? "—"} متر
          </span>
          <span className="flex items-center gap-1">
            <BedDouble size={14} />
            {property.rooms ?? "—"} خواب
          </span>
          <span className="text-xs text-slate-400">{typeLabel}</span>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <p className="font-bold text-blue-600 text-sm">{priceText}</p>
        </div>
      </div>
    </a>
  );
}
