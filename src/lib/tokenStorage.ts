const ACCESS_TOKEN_KEY = "access_token";
const SIGNED_OUT_KEY = "signed_out";

/**
 * Manages client-side accessToken storage.
 * The refreshToken is stored in a backend-managed HttpOnly cookie.
 */
export const accessTokenStorage = {
  getAccessToken: (): string | null =>
    typeof window !== "undefined"
      ? localStorage.getItem(ACCESS_TOKEN_KEY)
      : null,

  setAccessToken: (accessToken: string): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.removeItem(SIGNED_OUT_KEY);
  },

  clearAccessToken: (): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  },

  isSignedOut: (): boolean =>
    typeof window !== "undefined"
      ? localStorage.getItem(SIGNED_OUT_KEY) === "1"
      : false,

  markSignedOut: (): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.setItem(SIGNED_OUT_KEY, "1");
  },
};
