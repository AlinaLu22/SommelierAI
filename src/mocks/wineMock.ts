import type { Review, ShopPrice, Wine } from "@/types/wine";

// All names, prices and reviews below are made up.

export const mockWine: Wine = {
  id: "wine-001",
  name: "Reserve Cabernet Sauvignon",
  winery: "Stone Valley Winery",
  year: 2021,
  type: "red",
  region: "Upper Galilee, Israel",
  isKosher: true,
  rating: 4.2,
  ratingCount: 1284,
  // Stand-in picture from the internet; the real API will send the bottle's URL.
  imageUri:
    "https://placehold.co/600x900/7B1E3A/FFFFFF/png?text=Wine+Bottle",
  description:
    "A full-bodied red with a deep ruby colour. The nose opens with blackcurrant, ripe plum and a touch of cedar, followed by notes of vanilla and toasted oak from 14 months in French barrels. On the palate it is dry and well structured, with firm but rounded tannins and a long, lightly spiced finish. Serve at 16–18°C alongside grilled meats, mushroom dishes or aged hard cheeses. Drinks well now and should keep developing for another five to seven years.",
};

export const mockShopPrices: ShopPrice[] = [
  { id: "shop-1", shopName: "The Corner Cellar", price: 89.9, distanceKm: 1.2 },
  { id: "shop-2", shopName: "Vino Express", price: 94, distanceKm: null },
  {
    id: "shop-3",
    shopName: "Galilee Wine & Spirits Warehouse",
    price: 99.9,
    distanceKm: 6.8,
  },
];

export const mockReviews: Review[] = [
  {
    id: "review-1",
    userName: "Noa L.",
    rating: 5,
    text: "Rich and smooth. We opened it for Friday dinner and the bottle was gone quickly.",
    date: "2026-10-14",
  },
  {
    id: "review-2",
    userName: "Daniel K.",
    rating: 4,
    text: "Great value. Needs about half an hour to breathe.",
    date: "2026-09-02",
  },
  {
    id: "review-3",
    userName: "Maya R.",
    rating: 3.5,
    text: "Nice, but a bit too oaky for my taste.",
    date: "2026-07-21",
  },
];
