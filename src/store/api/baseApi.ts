import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { accessTokenStorage } from "@/lib/tokenStorage";
import { clearAuth, setAccessToken } from "@/store/slices/authSlice";
import type { AuthTokenResponse } from "@/types/api";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

// Sends accessToken as Bearer header and includes cookies so the HttpOnly refreshToken cookie is handled by the browser.
const fetchWithAccessToken = fetchBaseQuery({
  baseUrl: API_BASE,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as { auth?: { accessToken?: string | null } };
    const accessToken =
      state.auth?.accessToken ?? accessTokenStorage.getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
    return headers;
  },
});

// Calls /auth/refresh using only the backend-set HttpOnly refreshToken cookie (no expired accessToken header).
const fetchWithRefreshTokenCookie = fetchBaseQuery({
  baseUrl: API_BASE,
  credentials: "include",
});

const PUBLIC_AUTH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
]);

let refreshTokenPromise: Promise<string | null> | null = null;

/**
 * RTK Query baseQuery that attaches accessToken and refreshes it via the HttpOnly refreshToken cookie on 401.
 */
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await fetchWithAccessToken(args, api, extraOptions);

  const requestUrl = typeof args === "string" ? args : args.url;
  const isPublicAuth = PUBLIC_AUTH_PATHS.has(requestUrl);

  if (result.error && result.error.status === 401 && !isPublicAuth) {
    if (!refreshTokenPromise) {
      refreshTokenPromise = (async () => {
        try {
          const refreshResult = await fetchWithRefreshTokenCookie(
            {
              url: "/auth/refresh",
              method: "POST",
            },
            api,
            extraOptions,
          );
          const data = refreshResult.data as AuthTokenResponse | undefined;
          return data?.access_token ?? null;
        } finally {
          refreshTokenPromise = null;
        }
      })();
    }

    const newAccessToken = await refreshTokenPromise;
    if (newAccessToken) {
      api.dispatch(setAccessToken(newAccessToken));
      result = await fetchWithAccessToken(args, api, extraOptions);
    } else {
      api.dispatch(clearAuth());
      api.dispatch(baseApi.util.resetApiState());
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Auth",
    "Users",
    "User",
    "Products",
    "Product",
    "ProductImages",
    "Categories",
    "Category",
    "Bids",
    "MyWins",
    "Cart",
    "Orders",
    "Order",
  ],
  endpoints: () => ({}),
});
