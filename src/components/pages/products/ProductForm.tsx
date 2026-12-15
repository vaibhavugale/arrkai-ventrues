"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import { Save } from "lucide-react";
import { SpecificationsEditor } from "@/components/pages/products/SpecificationsEditor";
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  CardTitle,
  FormField,
  PageHeader,
  Select,
  Textarea,
  TextInput,
} from "@/components/ui";
import { ProductImagesSection } from "@/components/pages/products/ProductImagesSection";
import { getFormikFieldError, productSchema } from "@/lib/validation";
import { useListCategoriesQuery } from "@/store/api/categoriesApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useCreateProductMutation,
  useGetProductByIdQuery,
  useUpdateProductMutation,
} from "@/store/api/productsApi";
import type {
  CreateProductPayload,
  ListingType,
  Product,
  ProductImage,
  ProductStatus,
} from "@/types/api";

interface ProductFormValues {
  title: string;
  description: string;
  category_id: string;
  listing_type: ListingType;
  status: ProductStatus;
  stock: string;
  price: string;
  starting_price: string;
  buy_now_price: string;
  min_bid_increment: string;
  auction_start_time: string;
  auction_end_time: string;
  specificationsJson: string;
}

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const LISTING_TYPE_OPTIONS: { label: string; value: ListingType }[] = [
  { label: "Fixed Price", value: "FIXED_PRICE" },
  { label: "Auction", value: "AUCTION" },
  { label: "Auction with Buy Now", value: "AUCTION_WITH_BUY_NOW" },
];

const CREATE_STATUS_OPTIONS: { label: string; value: ProductStatus }[] = [
  { label: "Draft (save without publishing)", value: "DRAFT" },
  { label: "Active (publish immediately)", value: "ACTIVE" },
];

const EDIT_STATUS_OPTIONS: { label: string; value: ProductStatus }[] = [
  { label: "Draft", value: "DRAFT" },
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

function buildPricingPayload(
  values: ProductFormValues,
): Pick<
  CreateProductPayload,
  | "price"
  | "starting_price"
  | "buy_now_price"
  | "min_bid_increment"
  | "auction_start_time"
  | "auction_end_time"
> {
  if (values.listing_type === "FIXED_PRICE") {
    return { price: String(values.price ?? "").trim() };
  }

  const auctionStart = values.auction_start_time
    ? new Date(values.auction_start_time).toISOString()
    : undefined;
  const auctionEnd = values.auction_end_time
    ? new Date(values.auction_end_time).toISOString()
    : undefined;

  if (values.listing_type === "AUCTION") {
    return {
      starting_price: String(values.starting_price ?? "").trim(),
      min_bid_increment: String(values.min_bid_increment ?? "").trim(),
      ...(auctionStart ? { auction_start_time: auctionStart } : {}),
      ...(auctionEnd ? { auction_end_time: auctionEnd } : {}),
    };
  }

  return {
    starting_price: String(values.starting_price ?? "").trim(),
    buy_now_price: String(values.buy_now_price ?? "").trim(),
    min_bid_increment: String(values.min_bid_increment ?? "").trim(),
    ...(auctionStart ? { auction_start_time: auctionStart } : {}),
    ...(auctionEnd ? { auction_end_time: auctionEnd } : {}),
  };
}

function toInitialValues(product: Product | undefined): ProductFormValues {
  if (!product) {
    return {
      title: "",
      description: "",
      category_id: "",
      listing_type: "FIXED_PRICE",
      status: "DRAFT",
      stock: "1",
      price: "",
      starting_price: "",
      buy_now_price: "",
      min_bid_increment: "",
      auction_start_time: "",
      auction_end_time: "",
      specificationsJson: "{}",
    };
  }

  return {
    title: product.title ?? "",
    description: product.description ?? "",
    category_id: product.category_id ?? "",
    listing_type: product.listing_type,
    status: product.status,
    stock: String(product.stock ?? 0),
    price: product.price != null ? String(product.price) : "",
    starting_price:
      product.starting_price != null ? String(product.starting_price) : "",
    buy_now_price:
      product.buy_now_price != null ? String(product.buy_now_price) : "",
    min_bid_increment:
      product.min_bid_increment != null
        ? String(product.min_bid_increment)
        : "",
    auction_start_time: toDatetimeLocalValue(product.auction_start_time),
    auction_end_time: toDatetimeLocalValue(product.auction_end_time),
    specificationsJson: JSON.stringify(product.specifications ?? {}, null, 2),
  };
}

export interface ProductFormProps {
  productId?: string;
  onBack?: () => void;
  onSaved?: (product: Product) => void;
}

/**
 * Create/Edit product page view powered by Formik + Yup and RTK Query mutations.
 */
export function ProductForm({ productId, onBack, onSaved }: ProductFormProps) {
  const router = useRouter();
  const handleBack = onBack ?? (() => router.push("/dashboard/products"));
  const isEdit = Boolean(productId);

  const {
    data: loadedProduct,
    isLoading,
    error: loadError,
  } = useGetProductByIdQuery(productId ?? "", { skip: !productId });

  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useListCategoriesQuery({ page: 1, page_size: 100 });

  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();

  const [editedImages, setEditedImages] = useState<ProductImage[] | null>(null);
  const [stagedImageIds, setStagedImageIds] = useState<string[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const activeImages = editedImages ?? loadedProduct?.images ?? [];

  const initialValues = useMemo(
    () => toInitialValues(loadedProduct),
    [loadedProduct],
  );

  const formik = useFormik<ProductFormValues>({
    enableReinitialize: true,
    initialValues,
    validationSchema: productSchema,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      setFeedback(null);

      try {
        const specsText = String(values.specificationsJson ?? "").trim();
        const specifications = specsText
          ? (JSON.parse(specsText) as Record<string, unknown>)
          : {};

        const image_ids = activeImages.map((img) => img.id);

        const basePayload: CreateProductPayload = {
          title: String(values.title ?? "").trim(),
          description: String(values.description ?? "").trim(),
          category_id: String(values.category_id ?? "").trim(),
          listing_type: values.listing_type,
          stock:
            values.listing_type === "FIXED_PRICE" ? Number(values.stock) : 1,
          specifications,
          image_ids,
          ...buildPricingPayload(values),
        };

        if (isEdit && productId) {
          const updated = await updateProduct({
            productId,
            payload: {
              ...basePayload,
              status: values.status,
            },
          }).unwrap();
          setEditedImages(updated.images ?? activeImages);
          setStagedImageIds([]);
          setFeedback({
            type: "success",
            message: `Product "${updated.title}" updated.`,
          });
          onSaved?.(updated);
          return;
        }

        let created = await createProduct(basePayload).unwrap();

        if (values.status === "ACTIVE") {
          created = await updateProduct({
            productId: created.id,
            payload: { status: "ACTIVE", image_ids },
          }).unwrap();
        }

        setEditedImages([]);
        setStagedImageIds([]);
        resetForm();
        setFeedback({
          type: "success",
          message: `Product "${created.title}" created (${created.status}).`,
        });
        onSaved?.(created);
      } catch (err) {
        setFeedback({
          type: "error",
          message: getRtkErrorMessage(err, "Failed to save product."),
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const titleError = getFormikFieldError(formik, "title");
  const descriptionError = getFormikFieldError(formik, "description");
  const categoryError = getFormikFieldError(formik, "category_id");
  const listingTypeError = getFormikFieldError(formik, "listing_type");
  const statusError = getFormikFieldError(formik, "status");
  const stockError = getFormikFieldError(formik, "stock");
  const priceError = getFormikFieldError(formik, "price");
  const startingPriceError = getFormikFieldError(formik, "starting_price");
  const minBidError = getFormikFieldError(formik, "min_bid_increment");
  const buyNowError = getFormikFieldError(formik, "buy_now_price");
  const auctionStartError = getFormikFieldError(formik, "auction_start_time");
  const auctionEndError = getFormikFieldError(formik, "auction_end_time");
  const specsError = getFormikFieldError(formik, "specificationsJson");

  const validationErrors = Object.values(formik.errors).filter(
    (msg): msg is string => typeof msg === "string" && msg.length > 0,
  );
  const hasValidationBanner =
    formik.submitCount > 0 && validationErrors.length > 0;

  const isAuction =
    formik.values.listing_type === "AUCTION" ||
    formik.values.listing_type === "AUCTION_WITH_BUY_NOW";

  const categoryOptions = [
    {
      label: categoriesLoading ? "Loading categories..." : "Select a category",
      value: "",
    },
    ...(categoriesData?.items ?? []).map((cat) => ({
      label: cat.name,
      value: cat.id,
    })),
    ...(loadedProduct?.category_id &&
    !categoriesData?.items.some((cat) => cat.id === loadedProduct.category_id)
      ? [{ label: loadedProduct.category_id, value: loadedProduct.category_id }]
      : []),
  ];

  const activeAlert =
    feedback ??
    (loadError
      ? {
          type: "error" as const,
          message: getRtkErrorMessage(loadError, "Failed to load product."),
        }
      : categoriesError
        ? {
            type: "error" as const,
            message: getRtkErrorMessage(
              categoriesError,
              "Failed to load categories.",
            ),
          }
        : hasValidationBanner
          ? {
              type: "error" as const,
              message: `Please fix the highlighted fields: ${validationErrors.join(" ")}`,
            }
          : null);

  const actionButtons = (
    <>
      <Button
        variant="secondary"
        onClick={handleBack}
        disabled={formik.isSubmitting}
      >
        Cancel
      </Button>
      <Button
        type="submit"
        variant="primary"
        disabled={isLoading || formik.isSubmitting || isUploadingImages}
        leftIcon={<Save className="w-3.5 h-3.5" strokeWidth={2} />}
      >
        {formik.isSubmitting
          ? "Saving..."
          : isUploadingImages
            ? "Uploading images..."
            : isEdit
              ? "Save Changes"
              : "Save Product"}
      </Button>
    </>
  );

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="flex flex-col h-full"
      noValidate
    >
      <div className="px-7 pt-5 pb-3 border-b border-edge-divider">
        <Breadcrumb
          items={[
            { label: "Products", onClick: handleBack },
            {
              label: isEdit ? (loadedProduct?.title ?? "Edit") : "New",
              active: true,
            },
          ]}
        />
      </div>

      <div className="px-7 pt-4 pb-8">
        <PageHeader
          title={isEdit ? "Edit Product" : "Create Product"}
          subtitle={
            isEdit
              ? "Update product details, pricing, status, and images"
              : "Create a draft product, upload images, and optionally publish"
          }
          onBack={handleBack}
          backLabel="Back to products"
          actions={actionButtons}
        />

        {activeAlert && (
          <Alert variant={activeAlert.type} className="mt-4">
            {activeAlert.message}
          </Alert>
        )}

        {isLoading ? (
          <Card className="mt-5 px-7 py-6">
            <p className="text-[13.5px] text-ink-muted">
              Loading product details...
            </p>
          </Card>
        ) : (
          <>
            <Card className="mt-5 px-7 py-6">
              <CardTitle className="mb-6">Product Details & Pricing</CardTitle>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <FormField id="product-title" label="Title" error={titleError}>
                  <TextInput
                    id="product-title"
                    name="title"
                    type="text"
                    placeholder="e.g. Samsung Galaxy S25 Ultra"
                    value={formik.values.title}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(titleError)}
                  />
                </FormField>

                <FormField
                  id="product-category"
                  label="Category"
                  error={categoryError}
                  hint={
                    !categoriesLoading &&
                    (categoriesData?.items.length ?? 0) === 0
                      ? "No categories found yet."
                      : undefined
                  }
                >
                  <Select
                    id="product-category"
                    name="category_id"
                    options={categoryOptions}
                    value={formik.values.category_id}
                    disabled={categoriesLoading}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(categoryError)}
                  />
                </FormField>

                <FormField
                  id="product-listing-type"
                  label="Listing type"
                  error={listingTypeError}
                >
                  <Select
                    id="product-listing-type"
                    name="listing_type"
                    options={LISTING_TYPE_OPTIONS}
                    value={formik.values.listing_type}
                    onChange={(e) => {
                      const nextType = e.target.value as ListingType;
                      formik.handleChange(e);
                      if (nextType !== "FIXED_PRICE") {
                        void formik.setFieldValue("stock", "1");
                      }
                    }}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(listingTypeError)}
                  />
                </FormField>

                <FormField
                  id="product-status"
                  label="Status"
                  error={statusError}
                >
                  <Select
                    id="product-status"
                    name="status"
                    options={
                      isEdit ? EDIT_STATUS_OPTIONS : CREATE_STATUS_OPTIONS
                    }
                    value={formik.values.status}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(statusError)}
                  />
                </FormField>

                <FormField id="product-stock" label="Stock" error={stockError}>
                  <TextInput
                    id="product-stock"
                    name="stock"
                    type="number"
                    min={isAuction ? 1 : 0}
                    step={1}
                    value={isAuction ? "1" : formik.values.stock}
                    disabled={isAuction}
                    readOnly={isAuction}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(stockError)}
                  />
                </FormField>

                {formik.values.listing_type === "FIXED_PRICE" && (
                  <FormField
                    id="product-price"
                    label="Price"
                    error={priceError}
                  >
                    <TextInput
                      id="product-price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="e.g. 100000.00"
                      value={formik.values.price}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      hasError={Boolean(priceError)}
                    />
                  </FormField>
                )}

                {isAuction && (
                  <>
                    <FormField
                      id="product-starting-price"
                      label="Starting price"
                      error={startingPriceError}
                    >
                      <TextInput
                        id="product-starting-price"
                        name="starting_price"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="e.g. 250.00"
                        value={formik.values.starting_price}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        hasError={Boolean(startingPriceError)}
                      />
                    </FormField>

                    <FormField
                      id="product-min-bid"
                      label="Minimum bid increment"
                      error={minBidError}
                    >
                      <TextInput
                        id="product-min-bid"
                        name="min_bid_increment"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="e.g. 15.00"
                        value={formik.values.min_bid_increment}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        hasError={Boolean(minBidError)}
                      />
                    </FormField>

                    {formik.values.listing_type === "AUCTION_WITH_BUY_NOW" && (
                      <FormField
                        id="product-buy-now"
                        label="Buy now price"
                        error={buyNowError}
                      >
                        <TextInput
                          id="product-buy-now"
                          name="buy_now_price"
                          type="number"
                          step="0.01"
                          min="0.01"
                          placeholder="e.g. 650.00"
                          value={formik.values.buy_now_price}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          hasError={Boolean(buyNowError)}
                        />
                      </FormField>
                    )}

                    <FormField
                      id="product-auction-start"
                      label="Auction start time"
                      error={auctionStartError}
                    >
                      <TextInput
                        id="product-auction-start"
                        name="auction_start_time"
                        type="datetime-local"
                        value={formik.values.auction_start_time}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        hasError={Boolean(auctionStartError)}
                      />
                    </FormField>

                    <FormField
                      id="product-auction-end"
                      label="Auction end time"
                      error={auctionEndError}
                    >
                      <TextInput
                        id="product-auction-end"
                        name="auction_end_time"
                        type="datetime-local"
                        value={formik.values.auction_end_time}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        hasError={Boolean(auctionEndError)}
                      />
                    </FormField>
                  </>
                )}

                <FormField
                  id="product-description"
                  label="Description"
                  error={descriptionError}
                  className="md:col-span-2"
                >
                  <Textarea
                    id="product-description"
                    name="description"
                    rows={3}
                    placeholder="Flagship smartphone with titanium frame"
                    value={formik.values.description}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(descriptionError)}
                  />
                </FormField>

                <FormField
                  id="product-specifications"
                  label="Specifications (optional)"
                  error={specsError}
                  className="md:col-span-2"
                >
                  <SpecificationsEditor
                    key={loadedProduct?.id ?? "new-product-specs"}
                    value={formik.values.specificationsJson}
                    onChange={(nextJson) =>
                      void formik.setFieldValue("specificationsJson", nextJson)
                    }
                  />
                </FormField>
              </div>
            </Card>

            <ProductImagesSection
              productId={isEdit ? productId : undefined}
              images={activeImages}
              stagedImageIds={stagedImageIds}
              onImagesChange={(nextImages, nextStagedIds) => {
                setEditedImages(nextImages);
                setStagedImageIds(nextStagedIds);
              }}
              onUploadingChange={setIsUploadingImages}
            />

            {activeAlert && (
              <Alert variant={activeAlert.type} className="mt-5">
                {activeAlert.message}
              </Alert>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              {actionButtons}
            </div>
          </>
        )}
      </div>
    </form>
  );
}

