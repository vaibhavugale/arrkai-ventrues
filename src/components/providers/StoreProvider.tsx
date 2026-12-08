"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { accessTokenStorage } from "@/lib/tokenStorage";
import { useLazyGetMeQuery } from "@/store/api/authApi";
import { useAppDispatch } from "@/store/hooks";
import {
  clearAuth,
  hydrateAccessToken,
  setInitialized,
} from "@/store/slices/authSlice";
import { makeStore } from "@/store/store";

function AuthBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [triggerGetMe] = useLazyGetMeQuery();

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      if (accessTokenStorage.isSignedOut()) {
        if (active) dispatch(setInitialized(true));
        return;
      }

      dispatch(hydrateAccessToken());

      try {
        // If accessToken is missing or expired, baseQueryWithReauth refreshes it via the HttpOnly refreshToken cookie.
        await triggerGetMe().unwrap();
      } catch {
        if (active) dispatch(clearAuth());
      } finally {
        if (active) dispatch(setInitialized(true));
      }
    };

    void bootstrap();
    return () => {
      active = false;
    };
  }, [dispatch, triggerGetMe]);

  return <>{children}</>;
}

/**
 * Provides the Redux store and RTK Query cache, bootstrapping the auth session on mount.
 */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => makeStore());

  return (
    <Provider store={store}>
      <AuthBootstrap>{children}</AuthBootstrap>
    </Provider>
  );
}
