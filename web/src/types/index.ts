export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviewCount: number;
  images: string[];
  category: string;
  subcategory: string;
  sizes: string[];
  colors: string[];
  tags: string[];
  deliveryEta: string;
  nearbyStore: string;
  storeDistance: string;
  inStock: boolean;
  isNew: boolean;
  isTrending: boolean;
  description: string;
  aiMatch?: number;
}

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface FeedPost {
  id: string;
  creator: Creator;
  image: string;
  outfitTags: string[];
  likes: number;
  comments: number;
  saves: number;
  isAIGenerated: boolean;
  products: string[];
  caption: string;
  timeAgo: string;
}

export interface Creator {
  id: string;
  name: string;
  username: string;
  avatar: string;
  followers: number;
  verified: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  image: string;
}

export interface Brand {
  id: string;
  name: string;
  logo: string;
  discount?: string;
}

export interface Review {
  id: string;
  userName: string;
  avatar: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  images?: string[];
}

export interface Order {
  id: string;
  date: string;
  status: 'placed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered';
  items: CartItem[];
  total: number;
  deliveryAddress: string;
}

export type SortOption = 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'newest' | 'popularity';

export interface FilterState {
  categories: string[];
  brands: string[];
  sizes: string[];
  colors: string[];
  priceRange: [number, number];
  rating: number | null;
  delivery: string | null;
}
