import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { baseApi } from "@/store/api/baseApi";
import { setAccessToken, setUser } from "@/store/slices/authSlice";
import type {
  AuthTokenResponse,
  LoginPayload,
  RegisterPayload,
  RegisterResponse,
  UserResponse,
  UserRole,
} from "@/types/api";

export interface AdminCreateUserArgs {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<UserResponse, void>({
      query: () => "/auth/me",
      providesTags: ["Auth"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data));
        } catch {
          // Handled by baseQueryWithReauth / StoreProvider
        }
      },
    }),

    login: builder.mutation<AuthTokenResponse, LoginPayload>({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(setAccessToken(data.access_token));
        const meAction = dispatch(
          authApi.endpoints.getMe.initiate(undefined, { forceRefetch: true }),
        );
        try {
          const user = await meAction.unwrap();
          dispatch(setUser(user));
        } finally {
          meAction.unsubscribe();
        }
      },
    }),

    registerAccount: builder.mutation<RegisterResponse, RegisterPayload>({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(setAccessToken(data.access_token));
        dispatch(setUser(data.user));
      },
    }),

    adminCreateUser: builder.mutation<UserResponse, AdminCreateUserArgs>({
      async queryFn(args, _api, _extraOptions, fetchWithBQ) {
        const regResult = await fetchWithBQ({
          url: "/auth/register",
          method: "POST",
          body: {
            name: args.name,
            email: args.email,
            password: args.password,
          },
        });

        if (regResult.error) {
          return { error: regResult.error as FetchBaseQueryError };
        }

        const registered = regResult.data as RegisterResponse;
        if (args.role === "BUYER" && args.isActive) {
          return { data: registered.user };
        }

        const patchResult = await fetchWithBQ({
          url: `/users/${encodeURIComponent(registered.user.id)}`,
          method: "PATCH",
          body: {
            role: args.role,
            is_active: args.isActive,
          },
        });

        if (patchResult.error) {
          return { error: patchResult.error as FetchBaseQueryError };
        }

        return { data: patchResult.data as UserResponse };
      },
      invalidatesTags: ["Users"],
    }),
  }),
});

export const {
  useLazyGetMeQuery,
  useGetMeQuery,
  useLoginMutation,
  useRegisterAccountMutation,
  useAdminCreateUserMutation,
} = authApi;
