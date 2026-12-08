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
  reserve_price: string | null;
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
  reserve_price?: string | number | null;
  buy_now_price?: string | number | null;
  min_bid_increment?: string | number | null;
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
