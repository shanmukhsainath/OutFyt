import { FeedPost, Product, Recommendation, Shop } from "../types/domain";

export const shops: Shop[] = [
  {
    id: "shop-1",
    name: "Urban Thread Co.",
    distanceKm: 1.4,
    etaMinutes: 42,
    locality: "Indiranagar",
    inventoryHealth: "high"
  },
  {
    id: "shop-2",
    name: "Street Loom",
    distanceKm: 2.1,
    etaMinutes: 58,
    locality: "Koramangala",
    inventoryHealth: "medium"
  },
  {
    id: "shop-3",
    name: "Palette Studio",
    distanceKm: 3.6,
    etaMinutes: 78,
    locality: "HSR Layout",
    inventoryHealth: "high"
  }
];

export const products: Product[] = [
  {
    id: "product-1",
    name: "Cobalt Oversized Shirt",
    brand: "Urban Thread",
    price: 1499,
    color: "blue",
    category: "shirt",
    imageUrl:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=900&auto=format&fit=crop",
    sizes: ["S", "M", "L", "XL"],
    stock: 18,
    shopId: "shop-1",
    deliveryMinutes: 42,
    rating: 4.7,
    tags: ["oversized", "college", "brunch"]
  },
  {
    id: "product-2",
    name: "Ivory Wide-Leg Pants",
    brand: "Palette Studio",
    price: 1899,
    color: "white",
    category: "pants",
    imageUrl:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=900&auto=format&fit=crop",
    sizes: ["26", "28", "30", "32"],
    stock: 11,
    shopId: "shop-3",
    deliveryMinutes: 76,
    rating: 4.5,
    tags: ["minimal", "smart casual", "office"]
  },
  {
    id: "product-3",
    name: "White Court Sneakers",
    brand: "Street Loom",
    price: 2299,
    color: "white",
    category: "shoes",
    imageUrl:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=900&auto=format&fit=crop",
    sizes: ["6", "7", "8", "9", "10"],
    stock: 24,
    shopId: "shop-2",
    deliveryMinutes: 58,
    rating: 4.8,
    tags: ["daily", "clean", "sneakers"]
  }
];

export const feedPosts: FeedPost[] = [
  {
    id: "feed-1",
    username: "riya.styles",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=300&auto=format&fit=crop",
    imageUrl:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=900&auto=format&fit=crop",
    caption: "AI try-on before the Saturday plan. Keeping it clean.",
    occasion: "Brunch",
    style: "Minimal",
    votes: { slay: 248, mid: 32, nah: 8 }
  },
  {
    id: "feed-2",
    username: "arjun.fitcheck",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
    imageUrl:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=900&auto=format&fit=crop",
    caption: "Streetwear test: green layers or black layers?",
    occasion: "Concert",
    style: "Street",
    votes: { slay: 422, mid: 51, nah: 17 }
  }
];

export const blueShirtRecommendation: Recommendation = {
  headline: "Blue sharpens your neutral undertone.",
  explanation:
    "Cobalt creates clean contrast without washing you out. Keep the lower half light so the shirt stays the hero.",
  matchWith: ["Loose ivory pants", "White court sneakers", "Silver chain", "Soft gray tote"],
  colorsToWear: ["Ivory", "White", "Silver", "Soft gray"],
  colorsToAvoid: ["Neon green", "Rust orange", "Muddy brown"]
};
