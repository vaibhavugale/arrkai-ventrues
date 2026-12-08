export type UserRole = "BUYER" | "ADMIN" | "SELLER" | "SUPER_ADMIN";

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthTokenResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
}

export interface RegisterResponse extends AuthTokenResponse {
  user: UserResponse;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export type LoginPayload =
  | { email: string; password: string }
  | { userId: string; password: string };

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export type PaginatedUsersResponse = PaginatedResponse<UserResponse>;

export interface ListUsersParams {
  page?: number;
  page_size?: number;
  search?: string;
  role?: UserRole | "";
  is_active?: boolean | "";
}

export interface UpdateMyProfilePayload {
  name?: string;
  password?: string;
}

export interface UpdateUserPayload {
  name?: string;
  role?: UserRole;
  is_active?: boolean;
}

export type ListingType = "FIXED_PRICE" | "AUCTION" | "AUCTION_WITH_BUY_NOW";
export type ProductStatus = "DRAFT" | "ACTIVE" | "INACTIVE";
export type EmbeddingStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED";
export type ProductSortBy = "newest" | "price_asc" | "price_desc";
export type AuctionStatus =
  | "ACTIVE"
  | "SOLD"
  | "BOUGHT_NOW"
  | "NO_SALE"
  | "CANCELLED";
export type PaymentMethod = "MOCK_CARD" | "MOCK_UPI";
export type OrderType = "CART" | "BUY_NOW" | "AUCTION_WIN";
export type OrderStatus = "PAID" | "FAILED" | "PENDING";

export interface ProductImage {
  id: string;
  product_id?: string | null;
  image_url: string;
  display_order: number;
  is_primary: boolean;
  created_at?: string;
}

export interface Product {
  id: string;
  seller_id: string;
  category_id: string;
  title: string;
  description: string;
  listing_type: ListingType;
  price: string | null;
  starting_price: string | null;
  buy_now_price: string | null;
  min_bid_increment: string | null;
  stock: number;
  specifications: Record<string, unknown>;
  status: ProductStatus;
  embedding_status: EmbeddingStatus;
  embedding_version: number;
  embedding_updated_at?: string | null;
  is_deleted: boolean;
  images: ProductImage[];
  auction_start_time?: string | null;
  auction_end_time?: string | null;
  auction_status?: AuctionStatus | null;
  highest_bid?: string | null;
  highest_bidder_id?: string | null;
  winner_id?: string | null;
  is_paid?: boolean;
  created_at: string;
  updated_at: string;
}

export type PaginatedProductsResponse = PaginatedResponse<Product>;

export interface ListProductsParams {
  page?: number;
  page_size?: number;
  search?: string;
  category_id?: string;
  listing_type?: ListingType | "";
  status?: ProductStatus | "";
  sort_by?: ProductSortBy;
}

export interface AISearchParams {
  query: string;
  page?: number;
  page_size?: number;
}

export interface AISearchFilters {
  semantic_query: string;
  category: string | null;
  listing_type: string | null;
  min_price: number | null;
  max_price: number | null;
  sort_by: string | null;
}

export interface AISearchResponse {
  query: string;
  filters: AISearchFilters;
  search_mode: "semantic" | "keyword_fallback";
  items: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ProductImageSyncItem {
  id?: string;
  image_url: string;
  display_order: number;
  is_primary: boolean;
}

export interface CreateProductPayload {
  title: string;
  description: string;
  category_id: string;
  listing_type: ListingType;
  price?: string | number | null;
  starting_price?: string | number | null;
  buy_now_price?: string | number | null;
  min_bid_increment?: string | number | null;
  auction_start_time?: string | null;
  auction_end_time?: string | null;
  stock: number;
  specifications?: Record<string, unknown>;
  image_ids?: string[];
}

export type UpdateProductPayload = Partial<CreateProductPayload> & {
  status?: ProductStatus;
};

export interface Category {
  id: string;
  name: string;
  slug: string;
  created_at?: string;
  updated_at?: string;
}

export type PaginatedCategoriesResponse = PaginatedResponse<Category>;

export interface ListCategoriesParams {
  page?: number;
  page_size?: number;
  search?: string;
}

export interface CreateCategoryPayload {
  name: string;
  slug?: string;
}

export interface UpdateCategoryPayload {
  name: string;
  slug?: string;
}

export interface PlaceBidPayload {
  amount: string;
}

export interface BidResponse {
  id: string;
  product_id: string;
  bidder_id: string;
  amount: string;
  created_at: string;
}

export interface BidHistoryItem {
  id: string;
  product_id: string;
  bidder_name: string;
  amount: string;
  created_at: string;
}

export interface BidHistoryResponse {
  product_id: string;
  auction_status: AuctionStatus | null;
  highest_bid: string | null;
  auction_end_time: string | null;
  items: BidHistoryItem[];
}

export interface CartItem {
  id: string;
  product_id: string;
  title: string;
  primary_image_url: string | null;
  unit_price: string;
  quantity: number;
  line_total: string;
  available_stock: number;
  listing_type: ListingType;
}

export interface CartResponse {
  items: CartItem[];
  subtotal: string;
  total_items: number;
}

export interface AddToCartPayload {
  product_id: string;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface CheckoutPayload {
  payment_method: PaymentMethod;
  simulate_failure?: boolean;
}

export interface OrderItem {
  id: string;
  product_id: string;
  product_title: string;
  quantity: number;
  unit_price: string;
  line_total: string;
  created_at: string;
}

export interface OrderResponse {
  id: string;
  user_id: string;
  won_product_id: string | null;
  order_type: OrderType;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_reference: string;
  total_amount: string;
  items: OrderItem[];
  created_at: string;
}

export type OrderListResponse = PaginatedResponse<OrderResponse>;

export interface RecommendationResponse {
  product_id: string;
  strategy: "semantic" | "category_fallback";
  items: Product[];
}
