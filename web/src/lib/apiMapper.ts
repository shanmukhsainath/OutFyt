import { Product } from "@/types";
import { DJProduct } from "@/lib/api";

// DummyJSON prices are in USD. We display as INR (×85 approx).
const USD_TO_INR = 85;

// Infer realistic sizes from category
function getSizes(category: string): string[] {
  if (category.includes("shoes")) return ["6", "7", "8", "9", "10", "11"];
  if (["mens-watches", "womens-watches", "womens-bags", "womens-jewellery", "sunglasses", "fragrances", "beauty", "skin-care"].includes(category))
    return ["One Size"];
  return ["XS", "S", "M", "L", "XL", "XXL"];
}

// Generate delivery ETA text
const ETAS = [
  "Today by 9 PM",
  "Today by 11 PM",
  "Tomorrow by 2 PM",
  "Tomorrow by 10 PM",
];
const STORES = [
  "Urban Techwear — Koramangala",
  "Denim Studio — Indiranagar",
  "Sole Republic — MG Road",
  "Bloom Boutique — HSR Layout",
  "Fashion Hub — Whitefield",
  "Style Street — JP Nagar",
];
const DISTANCES = ["0.9 km", "1.2 km", "1.8 km", "2.1 km", "2.8 km", "3.5 km"];
const COLORS_MAP: Record<string, string[]> = {
  "mens-shirts":     ["White", "Blue", "Black", "Stripe"],
  tops:              ["White", "Grey", "Navy", "Pink"],
  "womens-dresses":  ["Floral", "Black", "Red", "Ivory"],
  "mens-shoes":      ["White", "Black", "Brown"],
  "womens-shoes":    ["Nude", "Black", "White", "Blush"],
  "womens-bags":     ["Black", "Tan", "Camel"],
  sunglasses:        ["Black", "Tortoise", "Gold"],
  "mens-watches":    ["Silver", "Black", "Gold"],
  "womens-watches":  ["Rose Gold", "Silver", "Black"],
  "womens-jewellery":["Gold", "Silver", "Rose Gold"],
  fragrances:        ["Original"],
  beauty:            ["Default"],
  "skin-care":       ["Default"],
};

function seed(id: number, arr: unknown[]) {
  return arr[id % arr.length];
}

export function mapDJProductToProduct(p: DJProduct): Product {
  const priceINR = Math.round(p.price * USD_TO_INR);
  const discount = Math.round(p.discountPercentage);
  const originalINR = Math.round(priceINR / (1 - discount / 100));

  return {
    id: String(p.id),
    name: p.title,
    brand: p.brand ?? p.category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    price: priceINR,
    originalPrice: originalINR,
    discount,
    rating: p.rating,
    reviewCount: Math.round(p.id * 137 + p.rating * 1000), // deterministic fake count
    images: p.images?.length ? p.images : [p.thumbnail],
    category: p.category,
    subcategory: p.tags?.[0] ?? p.category,
    sizes: getSizes(p.category),
    colors: COLORS_MAP[p.category] ?? ["Black", "White", "Grey"],
    tags: p.tags ?? [],
    deliveryEta: seed(p.id, ETAS) as string,
    nearbyStore: seed(p.id + 1, STORES) as string,
    storeDistance: seed(p.id + 2, DISTANCES) as string,
    inStock: p.stock > 0,
    isNew: p.id > 150,
    isTrending: p.rating >= 4.5,
    description: p.description,
    aiMatch: Math.min(99, Math.round(70 + p.rating * 5 + (p.id % 10))),
  };
}

export function mapDJProducts(list: DJProduct[]): Product[] {
  return list.map(mapDJProductToProduct);
}
