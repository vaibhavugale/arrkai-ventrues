import { baseApi } from "@/store/api/baseApi";
import type {
  Category,
  CreateCategoryPayload,
  ListCategoriesParams,
  PaginatedCategoriesResponse,
  UpdateCategoryPayload,
} from "@/types/api";

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listCategories: builder.query<
      PaginatedCategoriesResponse,
      ListCategoriesParams | void
    >({
      query: (params) => {
        const query = new URLSearchParams();
        if (params?.page) query.set("page", String(params.page));
        if (params?.page_size) query.set("page_size", String(params.page_size));
        if (params?.search?.trim()) query.set("search", params.search.trim());
        const qs = query.toString();
        return `/categories${qs ? `?${qs}` : ""}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((c) => ({
                type: "Category" as const,
                id: c.id,
              })),
              "Categories",
            ]
          : ["Categories"],
    }),

    getCategoryById: builder.query<Category, string>({
      query: (categoryId) => `/categories/${encodeURIComponent(categoryId)}`,
      providesTags: (_res, _err, categoryId) => [
        { type: "Category", id: categoryId },
      ],
    }),

    createCategory: builder.mutation<Category, CreateCategoryPayload>({
      query: (payload) => ({
        url: "/categories",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Categories"],
    }),

    updateCategory: builder.mutation<
      Category,
      { categoryId: string; payload: UpdateCategoryPayload }
    >({
      query: ({ categoryId, payload }) => ({
        url: `/categories/${encodeURIComponent(categoryId)}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_res, _err, { categoryId }) => [
        "Categories",
        { type: "Category", id: categoryId },
        "Products",
      ],
    }),

    deleteCategory: builder.mutation<void, string>({
      query: (categoryId) => ({
        url: `/categories/${encodeURIComponent(categoryId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, categoryId) => [
        "Categories",
        { type: "Category", id: categoryId },
      ],
    }),
  }),
});

export const {
  useListCategoriesQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi;

