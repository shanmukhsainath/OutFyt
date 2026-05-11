export type SkinTone = "warm" | "cool" | "neutral";

export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  color: string;
  category: "shirt" | "pants" | "shoes" | "accessory" | "dress";
  imageUrl: string;
  sizes: string[];
  stock: number;
  shopId: string;
  deliveryMinutes: number;
  rating: number;
  tags: string[];
};

export type Shop = {
  id: string;
  name: string;
  distanceKm: number;
  etaMinutes: number;
  locality: string;
  inventoryHealth: "high" | "medium" | "low";
};

export type FeedPost = {
  id: string;
  username: string;
  avatarUrl: string;
  imageUrl: string;
  caption: string;
  occasion: string;
  style: string;
  votes: {
    slay: number;
    mid: number;
    nah: number;
  };
};

export type Recommendation = {
  headline: string;
  explanation: string;
  matchWith: string[];
  colorsToWear: string[];
  colorsToAvoid: string[];
};

export type CartItem = {
  productId: string;
  size: string;
  quantity: number;
};

export type AuthSession = {
  userId: string;
  name: string;
  emailOrPhone: string;
  token: string;
};

export type AvatarProfile = {
  userId: string;
  name: string;
  faceImageUrl?: string | null;
  bodyData?: Record<string, unknown> | null;
  skinToneHex?: string | null;
  skinToneLabel?: string | null;
  heightCm?: number | null;
  preference?: string | null;
  avatarStatus: "not_started" | "scanned" | "ready";
};

export type TryOnResult = {
  jobId: string;
  userId: string;
  status: "queued" | "completed" | "failed";
  outputUrl: string;
  fitConfidence: number;
  generationMs: number;
};
