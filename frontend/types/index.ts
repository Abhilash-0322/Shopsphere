export interface User {
  id: number;
  email: string;
  full_name: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  role: 'customer' | 'seller' | 'admin';
  is_active: boolean;
  created_at: string;
  address?: Address | null;
}

export interface Address {
  id?: number;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon?: string;
  product_count?: number;
}

export interface ProductImage {
  id: number;
  url: string;
  alt?: string;
  is_primary: boolean;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  short_description?: string | null;
  price: number;
  compare_price?: number | null;
  image_url: string | null;
  images?: ProductImage[];
  category_id: number;
  seller_id: number;
  stock: number;
  sku?: string | null;
  brand?: string | null;
  tags?: string[];
  is_featured?: boolean;
  created_at: string;
  updated_at: string;
  category: Category;
  avg_rating?: number;
  review_count?: number;
  sold_count?: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  product: Product;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  total_quantity: number;
}

export interface WishlistItem {
  id: number;
  user_id: number;
  product_id: number;
  product: Product;
}

export interface OrderItem {
  id: number;
  product_id: number | null;
  quantity: number;
  price: number;
  product?: Product;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface Order {
  id: number;
  user_id: number;
  status: OrderStatus;
  total_price: number;
  shipping_address: string;
  payment_status: PaymentStatus;
  payment_id: string | null;
  coupon_code?: string | null;
  discount_amount?: number;
  tax_amount?: number;
  shipping_amount?: number;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
  tracking_number?: string | null;
  estimated_delivery?: string | null;
}

export interface Review {
  id: number;
  user_id: number;
  product_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  user_name: string;
  helpful_count?: number;
}

export interface SellerStats {
  total_products: number;
  total_stock: number;
  total_orders: number;
  sales_volume: number;
  earnings: number;
  seller_name: string;
  monthly_earnings?: number[];
  order_status_breakdown?: Record<string, number>;
  top_products?: Product[];
  recent_orders?: Order[];
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'order' | 'promo';
  is_read: boolean;
  link?: string | null;
  created_at: string;
}

export interface Toast {
  id: string;
  title?: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

export interface CouponValidation {
  valid: boolean;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  code: string;
  message: string;
}

export interface SearchResult {
  products: Product[];
  total: number;
  suggestions: string[];
}

export interface FilterState {
  categoryId: number | null;
  priceMin: number | null;
  priceMax: number | null;
  minRating: number | null;
  inStockOnly: boolean;
  sort: string;
  search: string;
  page: number;
  view: 'grid' | 'list';
}
