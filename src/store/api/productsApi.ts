import { baseApi } from "@/store/api/baseApi";
import type {
  AISearchParams,
  AISearchResponse,
  BidHistoryResponse,
  BidResponse,
  CheckoutPayload,
  CreateProductPayload,
  ListProductsParams,
  OrderResponse,
  PaginatedProductsResponse,
  PlaceBidPayload,
  Product,
  ProductImage,
  RecommendationResponse,
  UpdateProductPayload,
} from "@/types/api";

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listProducts: builder.query<
      PaginatedProductsResponse,
      ListProductsParams | void
    >({
      query: (params) => {
        const query = new URLSearchParams();
        if (params?.page) query.set("page", String(params.page));
        if (params?.page_size) query.set("page_size", String(params.page_size));
        if (params?.search?.trim()) query.set("search", params.search.trim());
        if (params?.category_id?.trim()) {
          query.set("category_id", params.category_id.trim());
        }
        if (params?.listing_type) {
          query.set("listing_type", params.listing_type);
        }
        if (params?.status) query.set("status", params.status);
        if (params?.sort_by) query.set("sort_by", params.sort_by);
        const qs = query.toString();
        return `/products${qs ? `?${qs}` : ""}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((p) => ({
                type: "Product" as const,
                id: p.id,
              })),
              "Products",
            ]
          : ["Products"],
    }),

    aiSearchProducts: builder.query<AISearchResponse, AISearchParams>({
      query: ({ query, page = 1, page_size = 20 }) => ({
        url: "/ai/search",
        method: "POST",
        body: { query, page, page_size },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((p) => ({
                type: "Product" as const,
                id: p.id,
              })),
              "Products",
            ]
          : ["Products"],
    }),

    getProductById: builder.query<Product, string>({
      query: (productId) => `/products/${encodeURIComponent(productId)}`,
      providesTags: (_res, _err, productId) => [
        { type: "Product", id: productId },
      ],
    }),

    getProductRecommendations: builder.query<
      RecommendationResponse,
      { productId: string; limit?: number }
    >({
      query: ({ productId, limit = 6 }) =>
        `/products/${encodeURIComponent(productId)}/recommendations?limit=${limit}`,
      providesTags: (_res, _err, { productId }) => [
        { type: "Product", id: productId },
      ],
    }),

    createProduct: builder.mutation<Product, CreateProductPayload>({
      query: (payload) => ({
        url: "/products",
        method: "POST",
        body: { ...payload, image_ids: payload.image_ids ?? [] },
      }),
      invalidatesTags: ["Products"],
    }),

    updateProduct: builder.mutation<
      Product,
      { productId: string; payload: UpdateProductPayload }
    >({
      query: ({ productId, payload }) => ({
        url: `/products/${encodeURIComponent(productId)}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_res, _err, { productId }) => [
        "Products",
        { type: "Product", id: productId },
      ],
    }),

    deleteProduct: builder.mutation<void, string>({
      query: (productId) => ({
        url: `/products/${encodeURIComponent(productId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, productId) => [
        "Products",
        { type: "Product", id: productId },
      ],
    }),

    listProductImages: builder.query<ProductImage[], string>({
      query: (productId) =>
        `/products/${encodeURIComponent(productId)}/images`,
      providesTags: (_res, _err, productId) => [
        { type: "ProductImages", id: productId },
      ],
    }),

    uploadStagedProductImage: builder.mutation<
      ProductImage,
      {
        file: File;
        displayOrder?: number;
        isPrimary?: boolean;
      }
    >({
      query: ({ file, displayOrder = 0, isPrimary = false }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("display_order", String(displayOrder));
        formData.append("is_primary", String(isPrimary));
        return {
          url: "/product-images/upload",
          method: "POST",
          body: formData,
        };
      },
    }),

    deleteStagedProductImage: builder.mutation<void, string>({
      query: (imageId) => ({
        url: `/product-images/${encodeURIComponent(imageId)}`,
        method: "DELETE",
      }),
    }),

    uploadProductImage: builder.mutation<
      ProductImage,
      {
        productId: string;
        file: File;
        displayOrder?: number;
        isPrimary?: boolean;
      }
    >({
      query: ({ productId, file, displayOrder = 0, isPrimary = false }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("display_order", String(displayOrder));
        formData.append("is_primary", String(isPrimary));
        return {
          url: `/products/${encodeURIComponent(productId)}/images`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: (_res, _err, { productId }) => [
        { type: "Product", id: productId },
        { type: "ProductImages", id: productId },
        "Products",
      ],
    }),

    replaceProductImage: builder.mutation<
      ProductImage,
      {
        productId: string;
        imageId: string;
        file?: File;
        displayOrder?: number;
        isPrimary?: boolean;
      }
    >({
      query: ({ productId, imageId, file, displayOrder, isPrimary }) => {
        const formData = new FormData();
        if (file) formData.append("file", file);
        if (displayOrder !== undefined) {
          formData.append("display_order", String(displayOrder));
        }
        if (isPrimary !== undefined) {
          formData.append("is_primary", String(isPrimary));
        }
        return {
          url: `/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`,
          method: "PUT",
          body: formData,
        };
      },
      invalidatesTags: (_res, _err, { productId }) => [
        { type: "Product", id: productId },
        { type: "ProductImages", id: productId },
        "Products",
      ],
    }),

    updateProductImageMetadata: builder.mutation<
      ProductImage,
      {
        productId: string;
        imageId: string;
        payload: { display_order?: number; is_primary?: boolean };
      }
    >({
      query: ({ productId, imageId, payload }) => ({
        url: `/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: (_res, _err, { productId }) => [
        { type: "Product", id: productId },
        { type: "ProductImages", id: productId },
        "Products",
      ],
    }),

    deleteProductImage: builder.mutation<
      void,
      { productId: string; imageId: string }
    >({
      query: ({ productId, imageId }) => ({
        url: `/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, { productId }) => [
        { type: "Product", id: productId },
        { type: "ProductImages", id: productId },
        "Products",
      ],
    }),

    getBidHistory: builder.query<BidHistoryResponse, string>({
      query: (productId) => `/products/${encodeURIComponent(productId)}/bids`,
      providesTags: (_res, _err, productId) => [
        { type: "Bids", id: productId },
      ],
    }),

    placeBid: builder.mutation<
      BidResponse,
      { productId: string; payload: PlaceBidPayload }
    >({
      query: ({ productId, payload }) => ({
        url: `/products/${encodeURIComponent(productId)}/bids`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (_res, _err, { productId }) => [
        { type: "Bids", id: productId },
        { type: "Product", id: productId },
        "Products",
      ],
    }),

    closeAuction: builder.mutation<Product, string>({
      query: (productId) => ({
        url: `/products/${encodeURIComponent(productId)}/close`,
        method: "POST",
      }),
      invalidatesTags: (_res, _err, productId) => [
        { type: "Product", id: productId },
        { type: "Bids", id: productId },
        "Products",
        "MyWins",
      ],
    }),

    getMyWins: builder.query<Product[], void>({
      query: () => "/products/my-wins",
      providesTags: ["MyWins"],
    }),

    payWonAuction: builder.mutation<
      OrderResponse,
      { productId: string; payload: CheckoutPayload }
    >({
      query: ({ productId, payload }) => ({
        url: `/products/${encodeURIComponent(productId)}/pay`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (_res, _err, { productId }) => [
        "MyWins",
        "Orders",
        { type: "Product", id: productId },
      ],
    }),
  }),
});

export const {
  useListProductsQuery,
  useAiSearchProductsQuery,
  useGetProductByIdQuery,
  useGetProductRecommendationsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useListProductImagesQuery,
  useUploadStagedProductImageMutation,
  useDeleteStagedProductImageMutation,
  useUploadProductImageMutation,
  useReplaceProductImageMutation,
  useUpdateProductImageMetadataMutation,
  useDeleteProductImageMutation,
  useGetBidHistoryQuery,
  usePlaceBidMutation,
  useCloseAuctionMutation,
  useGetMyWinsQuery,
  usePayWonAuctionMutation,
} = productsApi;

