import type { FormikErrors, FormikTouched } from "formik";
import * as Yup from "yup";

const nameRule = Yup.string().trim().required("Full name is required.");
const emailRule = Yup.string()
  .trim()
  .email("Enter a valid email address.")
  .required("Email is required.");
const newPasswordRule = Yup.string()
  .min(8, "Password must be at least 8 characters.")
  .required("Password is required.");
const confirmPasswordRule = Yup.string()
  .oneOf([Yup.ref("password")], "Passwords do not match.")
  .required("Please confirm your password.");

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parsePositiveNumber(val: string | number | undefined | null): number {
  if (val === undefined || val === null || String(val).trim() === "") {
    return NaN;
  }
  return Number(val);
}

export function isValidJsonObject(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
  } catch {
    return false;
  }
}

export const loginSchema = Yup.object({
  email: emailRule,
  password: Yup.string().required("Password is required."),
});

export const registerSchema = Yup.object({
  name: nameRule,
  email: emailRule,
  password: newPasswordRule,
  confirmPassword: confirmPasswordRule,
});

export const createUserSchema = Yup.object({
  name: nameRule,
  email: emailRule,
  role: Yup.string().oneOf(["BUYER", "ADMIN"]).required("Role is required."),
  status: Yup.string()
    .oneOf(["Active", "Inactive"])
    .required("Status is required."),
  password: newPasswordRule,
  confirmPassword: confirmPasswordRule,
});

export const editUserSchema = Yup.object({
  name: nameRule,
  role: Yup.string().oneOf(["BUYER", "ADMIN"]).required("Role is required."),
  isActive: Yup.boolean().required(),
});

export const profileSchema = Yup.object({
  name: nameRule,
  password: Yup.string()
    .test(
      "min-if-provided",
      "New password must be at least 8 characters.",
      (value) => !value || value.length >= 8,
    )
    .default(""),
  confirmPassword: Yup.string()
    .when("password", {
      is: (val: string | undefined) => Boolean(val && val.length > 0),
      then: (schema) =>
        schema
          .oneOf([Yup.ref("password")], "Passwords do not match.")
          .required("Please confirm your new password."),
      otherwise: (schema) => schema.notRequired(),
    })
    .default(""),
});

export const productSchema = Yup.object({
  title: Yup.string()
    .trim()
    .max(200, "Title cannot exceed 200 characters.")
    .required("Title is required."),
  description: Yup.string().trim().required("Description is required."),
  category_id: Yup.string()
    .trim()
    .matches(UUID_REGEX, "Please select a valid category.")
    .required("Please select a category."),
  listing_type: Yup.string()
    .oneOf(["FIXED_PRICE", "AUCTION", "AUCTION_WITH_BUY_NOW"])
    .required("Listing type is required."),
  status: Yup.string()
    .oneOf(["DRAFT", "ACTIVE", "INACTIVE"])
    .required("Status is required."),
  stock: Yup.number()
    .transform((value, originalValue) =>
      String(originalValue ?? "").trim() === "" ? undefined : value,
    )
    .typeError("Stock must be an integer.")
    .integer("Stock must be an integer.")
    .min(0, "Stock cannot be negative.")
    .required("Stock is required."),
  price: Yup.string().when("listing_type", {
    is: "FIXED_PRICE",
    then: (schema) =>
      schema
        .required("Price is required for Fixed Price listings.")
        .test("gt-zero", "Price must be greater than 0.", (v) => {
          if (!v || !String(v).trim()) return true;
          return parsePositiveNumber(v) > 0;
        }),
    otherwise: (schema) => schema.notRequired(),
  }),
  starting_price: Yup.string().when("listing_type", {
    is: (lt: string) => lt === "AUCTION" || lt === "AUCTION_WITH_BUY_NOW",
    then: (schema) =>
      schema
        .required("Starting price is required.")
        .test("gt-zero", "Starting price must be greater than 0.", (v) => {
          if (!v || !String(v).trim()) return true;
          return parsePositiveNumber(v) > 0;
        }),
    otherwise: (schema) => schema.notRequired(),
  }),
  min_bid_increment: Yup.string().when("listing_type", {
    is: (lt: string) => lt === "AUCTION" || lt === "AUCTION_WITH_BUY_NOW",
    then: (schema) =>
      schema
        .required("Minimum bid increment is required.")
        .test("gt-zero", "Minimum bid increment must be greater than 0.", (v) => {
          if (!v || !String(v).trim()) return true;
          return parsePositiveNumber(v) > 0;
        }),
    otherwise: (schema) => schema.notRequired(),
  }),
  buy_now_price: Yup.string().when("listing_type", {
    is: "AUCTION_WITH_BUY_NOW",
    then: (schema) =>
      schema
        .required("Buy now price is required.")
        .test("gt-zero", "Buy now price must be greater than 0.", (v) => {
          if (!v || !String(v).trim()) return true;
          return parsePositiveNumber(v) > 0;
        })
        .test(
          "gt-starting",
          "Buy now price must be greater than starting price.",
          function (v) {
            if (!v || !String(v).trim()) return true;
            const buyNow = parsePositiveNumber(v);
            const start = parsePositiveNumber(this.parent.starting_price);
            if (Number.isNaN(buyNow) || Number.isNaN(start)) return true;
            return buyNow > start;
          },
        ),
    otherwise: (schema) => schema.notRequired(),
  }),
  reserve_price: Yup.string().when("listing_type", {
    is: (lt: string) => lt === "AUCTION" || lt === "AUCTION_WITH_BUY_NOW",
    then: (schema) =>
      schema
        .notRequired()
        .test("gt-zero-opt", "Reserve price must be greater than 0.", (v) => {
          if (!v || !String(v).trim()) return true;
          return parsePositiveNumber(v) > 0;
        })
        .test(
          "gte-starting",
          "Reserve price must be at least the starting price.",
          function (v) {
            if (!v || !String(v).trim()) return true;
            const reserve = parsePositiveNumber(v);
            const start = parsePositiveNumber(this.parent.starting_price);
            if (Number.isNaN(reserve) || Number.isNaN(start)) return true;
            return reserve >= start;
          },
        )
        .test(
          "lte-buy-now",
          "Reserve price cannot exceed buy now price.",
          function (v) {
            if (!v || !String(v).trim()) return true;
            if (this.parent.listing_type !== "AUCTION_WITH_BUY_NOW") return true;
            const reserve = parsePositiveNumber(v);
            const buyNow = parsePositiveNumber(this.parent.buy_now_price);
            if (Number.isNaN(reserve) || Number.isNaN(buyNow)) return true;
            return reserve <= buyNow;
          },
        ),
    otherwise: (schema) => schema.notRequired(),
  }),
  specificationsJson: Yup.string()
    .test(
      "valid-json-object",
      "Specifications must be a valid JSON object (e.g. {\"brand\": \"Apple\"}).",
      (v) => isValidJsonObject(v ?? ""),
    )
    .default("{}"),
});

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categorySchema = Yup.object({
  name: Yup.string()
    .trim()
    .max(120, "Category name cannot exceed 120 characters.")
    .required("Category name is required."),
  slug: Yup.string()
    .trim()
    .test(
      "valid-slug",
      "Slug must contain only lowercase letters, numbers, and hyphens.",
      (value) => !value || SLUG_REGEX.test(value),
    )
    .default(""),
});

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/**
 * Validates image file type (JPEG, PNG, WebP, GIF, AVIF) and 10 MB size limit.
 */
export function validateProductImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return `"${file.name}" must be JPEG, PNG, WebP, GIF, or AVIF.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}" exceeds the 10 MB size limit.`;
  }
  return null;
}

/**
 * Returns the field validation message when the field has been touched or the form was submitted.
 */
export function getFieldError<T>(
  touched: FormikTouched<T>,
  errors: FormikErrors<T>,
  field: keyof T,
  submitCount = 0,
): string | undefined {
  if (!touched[field] && submitCount === 0) return undefined;
  const err = errors[field];
  return typeof err === "string" ? err : undefined;
}

/**
 * Shorthand to read a touched-or-submitted field error directly from a Formik instance.
 */
export function getFormikFieldError<T>(
  formik: {
    touched: FormikTouched<T>;
    errors: FormikErrors<T>;
    submitCount: number;
  },
  field: keyof T,
): string | undefined {
  return getFieldError(
    formik.touched,
    formik.errors,
    field,
    formik.submitCount,
  );
}
