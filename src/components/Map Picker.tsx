"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, X, Search } from "lucide-react";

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
const Circle = dynamic(
  () => import("react-leaflet").then((m) => m.Circle),
  { ssr: false }
);
const useMapEvents = dynamic(
  () => import("react-leaflet").then((m) => m.useMapEvents as any),
  { ssr: false }
) as any;

interface Props {
  city?: string;
  province?: string;
  lat: number | null;
  lng: number | null;
  onChange: (lat: number | null, lng: number | null) => void;
}

function LocationMarker({
  position,
  setPosition,
  onSet,
}: {
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void;
  onSet: (pos: [number, number]) => void;
}) {
  const map = useMapEvents({
    click(e: any) {
      const pos: [number, number] = [e.latlng.lat, e.latlng.lng];
      setPosition(pos);
      onSet(pos);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  return position ? (
    <>
      <Marker position={position} />
      <Circle
        center={position}
        radius={200}
        pathOptions={{
          color: "#2563eb",
          fillColor: "#3b82f6",
          fillOpacity: 0.2,
          weight: 2,
        }}
      />
    </>
  ) : null;
}

function MapCenterController({
  center,
  zoom,
}: {
  center: [number, number] | null;
  zoom: number;
}) {
  const map = useMapEvents({});
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom);
    }
  }, [center, zoom, map]);
  return null;
}

export default function MapPicker({
  city,
  province,
  lat,
  lng,
  onChange,
}: Props) {
  const [ready, setReady] = useState(false);
  const [position, setPosition] = useState<[number, number] | null>(
    lat && lng ? [lat, lng] : null
  );
  const [center, setCenter] = useState<[number, number] | null>(
    lat && lng ? [lat, lng] : null
  );
  const [zoom, setZoom] = useState(6);
  const [searching, setSearching] = useState(false);
  const [cityError, setCityError] = useState(false);

  // فیکس آیکون Marker
  useEffect(() => {
    setReady(true);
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

  // وقتی شهر عوض شد، مختصاتش رو پیدا کن و نقشه رو اونجا ببر
  useEffect(() => {
    if (!city || city.trim().length < 2) return;

    let cancelled = false;
    setSearching(true);
    setCityError(false);

    const timer = setTimeout(async () => {
      try {
        const query = `${city.trim()}, ${province ?? ""}, Iran`;
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&limit=1&accept-language=fa`;

        const res = await fetch(url, {
          headers: { "User-Agent": "MelkyabApp/1.0" },
        });
        const data = await res.json();

        if (cancelled) return;

        if (data && data.length > 0) {
          const c: [number, number] = [
            parseFloat(data[0].lat),
            parseFloat(data[0].lon),
          ];
          setCenter(c);
          setZoom(12);
        } else {
          setCityError(true);
        }
      } catch (e) {
        console.error("خطا در پیدا کردن شهر:", e);
        setCityError(true);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 800);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [city, province]);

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
      {/* پیام جستجوی شهر */}
      {searching && (
        <div className="mb-2 flex items-center gap-2 text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
          <Search size={14} className="animate-pulse" />
          در حال پیدا کردن شهر «{city}»...
        </div>
      )}
      {cityError && !searching && (
        <div className="mb-2 text-xs text-amber-700 bg-amber-50 px-3 py-2 rounded-lg">
          شهر «{city}» روی نقشه پیدا نشد. می‌تونی دستی روی نقشه کلیک کنی.
        </div>
      )}

      <div className="h-72 rounded-xl overflow-hidden border border-slate-200 relative">
        <MapContainer
          center={center ?? position ?? [35.6892, 51.389]}
          zoom={zoom}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapCenterController center={center} zoom={zoom} />
          <LocationMarker
            position={position}
            setPosition={setPosition}
            onSet={handleSet}
          />
        </MapContainer>

        {position && (
          <button
            type="button"
            onClick={clear}
            className="absolute top-2 right-2 bg-white/95 backdrop-blur rounded-lg p-1.5 shadow-md hover:bg-white z-[1000]"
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
            : city
            ? "روی نقشه کلیک کنید تا موقعیت دقیق ملک را انتخاب کنید"
            : "ابتدا شهر را وارد کنید، سپس روی نقشه کلیک کنید"}
        </p>
      </div>
    </div>
  );
}
