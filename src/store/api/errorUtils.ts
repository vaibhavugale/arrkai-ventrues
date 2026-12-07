import type { SerializedError } from "@reduxjs/toolkit";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

function isFetchBaseQueryError(
  error: unknown,
): error is FetchBaseQueryError {
  return typeof error === "object" && error !== null && "status" in error;
}

function isSerializedError(error: unknown): error is SerializedError {
  return typeof error === "object" && error !== null && "message" in error;
}

/**
 * Formats FastAPI `{ detail }` errors from RTK Query responses into human-readable messages.
 */
export function getRtkErrorMessage(
  error: unknown,
  fallback = "Request failed.",
): string {
  if (!error) return fallback;

  if (isFetchBaseQueryError(error)) {
    const data = error.data as
      | { detail?: string | Array<{ loc?: unknown[]; msg?: string }> }
      | undefined;

    if (typeof data?.detail === "string") {
      return data.detail;
    }

    if (Array.isArray(data?.detail) && data.detail.length > 0) {
      const first = data.detail[0];
      const field = Array.isArray(first?.loc)
        ? first.loc[first.loc.length - 1]
        : undefined;
      const msg = first?.msg ?? "Validation failed";
      return field ? `${String(field)}: ${msg}` : String(msg);
    }

    if ("error" in error && typeof error.error === "string") {
      return error.error;
    }

    if (typeof error.status === "number") {
      return `Request failed (${error.status})`;
    }
  }

  if (isSerializedError(error) && error.message) {
    return error.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

