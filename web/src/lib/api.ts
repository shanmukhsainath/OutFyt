// DummyJSON raw product type
export interface DJProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  category: string;
  thumbnail: string;
  images: string[];
  tags?: string[];
}

export interface DJProductsResponse {
  products: DJProduct[];
  total: number;
  skip: number;
  limit: number;
}

export interface DJCategory {
  slug: string;
  name: string;
  url: string;
}

const BASE = "https://dummyjson.com";

// ─── Fetch helpers ──────────────────────────────────────────────────────────

export async function fetchProducts(params?: {
  limit?: number;
  skip?: number;
  select?: string;
  q?: string;
  category?: string;
  sortBy?: string;
  order?: "asc" | "desc";
}): Promise<DJProductsResponse> {
  const {
    limit = 30,
    skip = 0,
    select,
    q,
    category,
    sortBy,
    order,
  } = params ?? {};

  let url: string;

  if (q) {
    url = `${BASE}/products/search?q=${encodeURIComponent(q)}&limit=${limit}&skip=${skip}`;
  } else if (category) {
    url = `${BASE}/products/category/${encodeURIComponent(category)}?limit=${limit}&skip=${skip}`;
  } else {
    url = `${BASE}/products?limit=${limit}&skip=${skip}`;
  }

  if (sortBy) url += `&sortBy=${sortBy}&order=${order ?? "asc"}`;
  if (select) url += `&select=${select}`;

  const res = await fetch(url, { next: { revalidate: 300 } }); // 5-min cache
  if (!res.ok) throw new Error(`DummyJSON error: ${res.status}`);
  return res.json();
}

export async function fetchProductById(id: number | string): Promise<DJProduct> {
  const res = await fetch(`${BASE}/products/${id}`, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`DummyJSON error: ${res.status}`);
  return res.json();
}

export async function fetchCategories(): Promise<DJCategory[]> {
  const res = await fetch(`${BASE}/products/categories`, { next: { revalidate: 3600 } });
  if (!res.ok) return [];
  return res.json();
}

// ─── Fashion categories we care about ───────────────────────────────────────

export const FASHION_CATEGORIES: { slug: string; label: string; icon: string }[] = [
  { slug: "mens-shirts",       label: "Men's Shirts",   icon: "👔" },
  { slug: "tops",              label: "Tops",            icon: "👕" },
  { slug: "womens-dresses",    label: "Dresses",         icon: "👗" },
  { slug: "mens-shoes",        label: "Men's Shoes",     icon: "👟" },
  { slug: "womens-shoes",      label: "Women's Shoes",   icon: "👠" },
  { slug: "womens-bags",       label: "Bags",            icon: "👜" },
  { slug: "sunglasses",        label: "Sunglasses",      icon: "🕶️" },
  { slug: "mens-watches",      label: "Men's Watches",   icon: "⌚" },
  { slug: "womens-watches",    label: "Women's Watches", icon: "⌚" },
  { slug: "womens-jewellery",  label: "Jewellery",       icon: "💍" },
  { slug: "fragrances",        label: "Fragrances",      icon: "🌸" },
  { slug: "beauty",            label: "Beauty",          icon: "💄" },
  { slug: "skin-care",         label: "Skin Care",       icon: "🧴" },
];

// Preferred fetch order for the homepage
export const HOME_CATEGORIES = [
  "mens-shirts",
  "womens-dresses",
  "tops",
  "mens-shoes",
  "womens-shoes",
  "womens-bags",
  "sunglasses",
  "fragrances",
];
