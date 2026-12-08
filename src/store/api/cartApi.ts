import { baseApi } from "@/store/api/baseApi";
import type {
  AddToCartPayload,
  CartResponse,
  CheckoutPayload,
  OrderResponse,
  UpdateCartItemPayload,
} from "@/types/api";

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<CartResponse, void>({
      query: () => "/cart",
      providesTags: ["Cart"],
    }),

    addToCart: builder.mutation<CartResponse, AddToCartPayload>({
      query: (payload) => ({
        url: "/cart/items",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Cart"],
    }),

    updateCartItem: builder.mutation<
      CartResponse,
      { itemId: string; payload: UpdateCartItemPayload }
    >({
      query: ({ itemId, payload }) => ({
        url: `/cart/items/${encodeURIComponent(itemId)}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: ["Cart"],
    }),

    removeCartItem: builder.mutation<CartResponse, string>({
      query: (itemId) => ({
        url: `/cart/items/${encodeURIComponent(itemId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),

    checkoutCart: builder.mutation<OrderResponse, CheckoutPayload>({
      query: (payload) => ({
        url: "/checkout",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Cart", "Orders", "Products", "MyWins"],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useCheckoutCartMutation,
} = cartApi;

