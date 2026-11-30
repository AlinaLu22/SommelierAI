import { mockWine } from "@/mocks/wineMock";
import type { BoundingBox, WineMatch } from "@/types/match";

// Made up, like the rest of the mock data.

/** The box around the bottle in position 0–4 of the mock shelf photo. */
function bottleBox(position: number): BoundingBox {
  const centre = 140 + position * 230;
  return {
    x: (centre - 85) / 1200,
    y: 120 / 800,
    width: 170 / 1200,
    height: 575 / 800,
  };
}

/** Every bottle "recognised" on the shelf, in shelf order. */
export const mockShelfWines: WineMatch[] = [
  {
    id: "wine-002",
    name: "Old Vine Merlot",
    winery: "Hilltop Cellars",
    shortDescription: "Soft and plummy with a hint of cocoa",
    year: 2020,
    type: "red",
    region: "Judean Hills, Israel",
    isKosher: false,
    rating: 3.9,
    ratingCount: 212,
    description:
      "A soft, easy-drinking Merlot with ripe plum, red cherry and a little cocoa on the finish.",
    imageUri: mockWine.imageUri,
    matchScore: 0.61,
    bbox: bottleBox(0),
  },
  { ...mockWine, matchScore: 0.92, bbox: bottleBox(1) },
  {
    id: "wine-003",
    name: "Coastal Chardonnay",
    winery: "Blue Dune Winery",
    shortDescription: "Crisp citrus and green apple, lightly oaked",
    year: 2023,
    type: "white",
    region: "Shomron, Israel",
    isKosher: true,
    rating: 4.5,
    ratingCount: 486,
    description:
      "A bright Chardonnay with lemon, green apple and a light touch of oak. Serve well chilled with fish or salads.",
    imageUri: mockWine.imageUri,
    matchScore: 0.88,
    bbox: bottleBox(2),
  },
  {
    id: "wine-004",
    name: "Sunset Rosé",
    winery: "Desert Bloom Estate",
    shortDescription: "Dry rosé with strawberry and watermelon",
    year: 2024,
    type: "rose",
    region: "Negev, Israel",
    isKosher: false,
    rating: 4.9,
    ratingCount: 97,
    description:
      "A dry, pale rosé full of fresh strawberry and watermelon, with a clean mineral finish.",
    imageUri: mockWine.imageUri,
    matchScore: 0.97,
    bbox: bottleBox(3),
  },
  {
    id: "wine-005",
    name: "Brut Reserve",
    winery: "Silver Brook",
    shortDescription: "Fine bubbles, brioche and pear",
    year: 2022,
    type: "sparkling",
    region: "Golan Heights, Israel",
    isKosher: true,
    rating: 4.1,
    ratingCount: 153,
    description:
      "A traditional-method sparkling wine with fine bubbles and notes of brioche and ripe pear.",
    imageUri: mockWine.imageUri,
    matchScore: 0.55,
    bbox: bottleBox(4),
  },
];
