import { mockWine } from "@/mocks/wineMock";
import type { Wine } from "@/types/wine";

// Made up. Sample wines for the developer menu and for testing screens.

export const mockShelfWines: (Wine & { shortDescription?: string })[] = [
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
  },
  mockWine,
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
  },
];
