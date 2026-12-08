import { baseApi } from "@/store/api/baseApi";
import type { OrderListResponse, OrderResponse } from "@/types/api";

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listOrders: builder.query<
      OrderListResponse,
      { page?: number; page_size?: number } | void
    >({
      query: (params) => {
        const query = new URLSearchParams();
        if (params?.page) query.set("page", String(params.page));
        if (params?.page_size) query.set("page_size", String(params.page_size));
        const qs = query.toString();
        return `/orders${qs ? `?${qs}` : ""}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((o) => ({
                type: "Order" as const,
                id: o.id,
              })),
              "Orders",
            ]
          : ["Orders"],
    }),

    getOrderById: builder.query<OrderResponse, string>({
      query: (orderId) => `/orders/${encodeURIComponent(orderId)}`,
      providesTags: (_res, _err, orderId) => [{ type: "Order", id: orderId }],
    }),
  }),
});

export const { useListOrdersQuery, useGetOrderByIdQuery } = ordersApi;

