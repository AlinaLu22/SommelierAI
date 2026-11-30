export type WineType = "red" | "white" | "rose" | "sparkling";

export type Wine = {
  id: string;
  name: string;
  winery: string;
  year: number;
  type: WineType;
  region: string;
  /** `null` means we don't know. */
  isKosher: boolean | null;
  /** Average rating, 0–5. */
  rating: number;
  ratingCount: number;
  description: string;
  imageUri?: string;
};

export type ShopPrice = {
  id: string;
  shopName: string;
  /** Price in ILS (₪). */
  price: number;
  /** `null` means the shop is online only. */
  distanceKm: number | null;
  url?: string;
};

export type Review = {
  id: string;
  userName: string;
  /** 0–5. */
  rating: number;
  text: string;
  /** ISO 8601 date, e.g. "2026-10-14". */
  date: string;
};
