import { baseApi } from "@/store/api/baseApi";
import { setUser } from "@/store/slices/authSlice";
import type {
  ListUsersParams,
  PaginatedUsersResponse,
  UpdateMyProfilePayload,
  UpdateUserPayload,
  UserResponse,
} from "@/types/api";

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyProfile: builder.query<UserResponse, void>({
      query: () => "/users/me",
      providesTags: ["Auth"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data));
        } catch {
          // Handled by baseQueryWithReauth
        }
      },
    }),

    updateMyProfile: builder.mutation<UserResponse, UpdateMyProfilePayload>({
      query: (body) => ({
        url: "/users/me",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Auth"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data));
        } catch {
          // Propagated to caller
        }
      },
    }),

    listUsers: builder.query<PaginatedUsersResponse, ListUsersParams | void>({
      query: (params) => {
        const query = new URLSearchParams();
        if (params?.page) query.set("page", String(params.page));
        if (params?.page_size) query.set("page_size", String(params.page_size));
        if (params?.search?.trim()) query.set("search", params.search.trim());
        if (params?.role) query.set("role", params.role);
        if (typeof params?.is_active === "boolean") {
          query.set("is_active", String(params.is_active));
        }
        const qs = query.toString();
        return `/users${qs ? `?${qs}` : ""}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((u) => ({ type: "User" as const, id: u.id })),
              "Users",
            ]
          : ["Users"],
    }),

    getUserById: builder.query<UserResponse, string>({
      query: (userId) => `/users/${encodeURIComponent(userId)}`,
      providesTags: (_res, _err, userId) => [{ type: "User", id: userId }],
    }),

    updateUser: builder.mutation<
      UserResponse,
      { userId: string; payload: UpdateUserPayload }
    >({
      query: ({ userId, payload }) => ({
        url: `/users/${encodeURIComponent(userId)}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: (_res, _err, { userId }) => [
        "Users",
        { type: "User", id: userId },
      ],
      async onQueryStarted(_arg, { dispatch, getState, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const state = getState() as { auth?: { user?: UserResponse | null } };
          if (state.auth?.user?.id === data.id) {
            dispatch(setUser(data));
          }
        } catch {
          // Propagated to caller
        }
      },
    }),
  }),
});

export const {
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useListUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
} = usersApi;

