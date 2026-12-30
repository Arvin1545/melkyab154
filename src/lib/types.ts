export type PropertyStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "archived"
  | "sold";

export type DealType = "sale" | "rent";
export type PropertyType = "apartment" | "villa" | "land" | "shop" | "office";

export interface Property {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  deal_type: DealType;
  property_type: PropertyType;
  province: string;
  city: string;
  district: string | null;
  address: string | null;
  area: number | null;
  rooms: number | null;
  floor: number | null;
  total_floors: number | null;
  build_year: number | null;
  price: number | null;
  deposit: number | null;
  rent: number | null;
  amenities: string[];
  lat: number | null;
  lng: number | null;
  images: string[];
  status: PropertyStatus;
  reject_reason: string | null;
  expires_at: string | null;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: "user" | "admin";
  created_at: string;
}
