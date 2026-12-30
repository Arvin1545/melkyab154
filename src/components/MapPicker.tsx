"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, X } from "lucide-react";

// بارگذاری داینامیک Leaflet (چون SSR نمی‌خوایم)
const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then((m) => m.Marker),
  { ssr: false }
);
const useMapEvents = dynamic(
  () => import("react-leaflet").then((m) => m.useMapEvents as any),
  { ssr: false }
) as any;

interface Props {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number | null, lng: number | null) => void;
}

function LocationMarker({
  position,
  setPosition,
}: {
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void;
}) {
  const map = useMapEvents({
    click(e: any) {
      setPosition([e.latlng.lat, e.latlng.lng]);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  return position ? (
    <Marker position={position} />
  ) : null;
}

export default function MapPicker({ lat, lng, onChange }: Props) {
  const [ready, setReady] = useState(false);
  const [position, setPosition] = useState<[number, number] | null>(
    lat && lng ? [lat, lng] : null
  );

  useEffect(() => {
    setReady(true);
    // فیکس آیکون Marker در Leaflet
    import("leaflet").then((L) => {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });
    });
  }, []);

  function handleSet(pos: [number, number]) {
    setPosition(pos);
    onChange(pos[0], pos[1]);
  }

  function clear() {
    setPosition(null);
    onChange(null, null);
  }

  if (!ready) {
    return (
      <div className="h-64 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-sm">
        در حال بارگذاری نقشه...
      </div>
    );
  }

  return (
    <div>
      <div className="h-64 rounded-xl overflow-hidden border border-slate-200 relative">
        <MapContainer
          center={position ?? [35.6892, 51.389]}
          zoom={6}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} setPosition={handleSet} />
        </MapContainer>

        {position && (
          <button
            type="button"
            onClick={clear}
            className="absolute top-2 right-2 bg-white/95 backdrop-blur rounded-lg p-1.5 shadow-md hover:bg-white"
            title="حذف موقعیت"
          >
            <X size={16} className="text-red-600" />
          </button>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between text-xs">
        <p className="text-slate-500 flex items-center gap-1">
          <MapPin size={12} />
          {position
            ? `موقعیت انتخاب شد: ${position[0].toFixed(4)}, ${position[1].toFixed(4)}`
            : "روی نقشه کلیک کنید تا موقعیت دقیق ملک را انتخاب کنید"}
        </p>
      </div>
    </div>
  );
}
