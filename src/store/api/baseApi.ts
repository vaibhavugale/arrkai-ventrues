import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { tokenStorage } from "@/lib/tokenStorage";
import { clearAuth, setCredentials } from "@/store/slices/authSlice";
import type { TokenPair } from "@/types/api";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as { auth?: { accessToken?: string | null } };
    const token = state.auth?.accessToken ?? tokenStorage.getAccess();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const PUBLIC_AUTH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
]);

let refreshPromise: Promise<TokenPair | null> | null = null;

/**
 * RTK Query baseQuery with Bearer auth injection and single-flight refresh token rotation on 401.
 */
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  const requestUrl = typeof args === "string" ? args : args.url;
  const isPublicAuth = PUBLIC_AUTH_PATHS.has(requestUrl);

  if (result.error && result.error.status === 401 && !isPublicAuth) {
    const refreshToken = tokenStorage.getRefresh();
    if (!refreshToken) {
      api.dispatch(clearAuth());
      return result;
    }

    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const refreshResult = await rawBaseQuery(
            {
              url: "/auth/refresh",
              method: "POST",
              body: { refresh_token: refreshToken },
            },
            api,
            extraOptions,
          );
          if (refreshResult.data) {
            return refreshResult.data as TokenPair;
          }
          return null;
        } finally {
          refreshPromise = null;
        }
      })();
    }

    const newTokens = await refreshPromise;
    if (newTokens) {
      api.dispatch(setCredentials({ tokens: newTokens }));
      result = await rawBaseQuery(args, api, extraOptions);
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
  tagTypes: ["Auth", "Users", "User", "Products", "Product", "ProductImages"],
  endpoints: () => ({}),
});

