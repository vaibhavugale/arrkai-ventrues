"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import { Save } from "lucide-react";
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
import {
  ProductImagesSection,
  type QueuedProductImage,
} from "@/components/pages/products/ProductImagesSection";
import { getFieldError, productSchema } from "@/lib/validation";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useCreateProductMutation,
  useGetProductByIdQuery,
  useUpdateProductMutation,
  useUploadProductImageMutation,
} from "@/store/api/productsApi";
import type {
  CreateProductPayload,
  ListingType,
  Product,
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
  reserve_price: string;
  buy_now_price: string;
  min_bid_increment: string;
  specificationsJson: string;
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
  | "reserve_price"
  | "buy_now_price"
  | "min_bid_increment"
> {
  if (values.listing_type === "FIXED_PRICE") {
    return { price: values.price.trim() };
  }

  const reserve = values.reserve_price.trim();
  if (values.listing_type === "AUCTION") {
    return {
      starting_price: values.starting_price.trim(),
      min_bid_increment: values.min_bid_increment.trim(),
      ...(reserve ? { reserve_price: reserve } : {}),
    };
  }

  return {
    starting_price: values.starting_price.trim(),
    buy_now_price: values.buy_now_price.trim(),
    min_bid_increment: values.min_bid_increment.trim(),
    ...(reserve ? { reserve_price: reserve } : {}),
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
      reserve_price: "",
      buy_now_price: "",
      min_bid_increment: "",
      specificationsJson: "{}",
    };
  }

  return {
    title: product.title,
    description: product.description,
    category_id: product.category_id,
    listing_type: product.listing_type,
    status: product.status,
    stock: String(product.stock),
    price: product.price ?? "",
    starting_price: product.starting_price ?? "",
    reserve_price: product.reserve_price ?? "",
    buy_now_price: product.buy_now_price ?? "",
    min_bid_increment: product.min_bid_increment ?? "",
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
  const handleBack = onBack ?? (() => router.push("/products"));
  const isEdit = Boolean(productId);

  const {
    data: loadedProduct,
    isLoading,
    error: loadError,
  } = useGetProductByIdQuery(productId ?? "", { skip: !productId });

  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [uploadProductImage] = useUploadProductImageMutation();

  const [queuedImages, setQueuedImages] = useState<QueuedProductImage[]>([]);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const formik = useFormik<ProductFormValues>({
    enableReinitialize: true,
    initialValues: toInitialValues(loadedProduct),
    validationSchema: productSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setFeedback(null);
      const specsText = values.specificationsJson.trim();
      const specifications = specsText
        ? (JSON.parse(specsText) as Record<string, unknown>)
        : {};

      const basePayload: CreateProductPayload = {
        title: values.title.trim(),
        description: values.description.trim(),
        category_id: values.category_id.trim(),
        listing_type: values.listing_type,
        stock: Number(values.stock),
        specifications,
        ...buildPricingPayload(values),
      };

      try {
        if (isEdit && productId) {
          const updated = await updateProduct({
            productId,
            payload: {
              ...basePayload,
              status: values.status,
            },
          }).unwrap();
          setFeedback({
            type: "success",
            message: `Product "${updated.title}" updated.`,
          });
          onSaved?.(updated);
          return;
        }

        let created = await createProduct(basePayload).unwrap();

        for (let i = 0; i < queuedImages.length; i++) {
          const item = queuedImages[i];
          await uploadProductImage({
            productId: created.id,
            file: item.file,
            displayOrder: i,
            isPrimary: item.isPrimary,
          }).unwrap();
          URL.revokeObjectURL(item.previewUrl);
        }

        if (values.status === "ACTIVE") {
          created = await updateProduct({
            productId: created.id,
            payload: { status: "ACTIVE" },
          }).unwrap();
        }

        setQueuedImages([]);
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

  const titleError = getFieldError(formik.touched, formik.errors, "title");
  const descriptionError = getFieldError(
    formik.touched,
    formik.errors,
    "description",
  );
  const categoryError = getFieldError(
    formik.touched,
    formik.errors,
    "category_id",
  );
  const stockError = getFieldError(formik.touched, formik.errors, "stock");
  const priceError = getFieldError(formik.touched, formik.errors, "price");
  const startingPriceError = getFieldError(
    formik.touched,
    formik.errors,
    "starting_price",
  );
  const minBidError = getFieldError(
    formik.touched,
    formik.errors,
    "min_bid_increment",
  );
  const buyNowError = getFieldError(
    formik.touched,
    formik.errors,
    "buy_now_price",
  );
  const reserveError = getFieldError(
    formik.touched,
    formik.errors,
    "reserve_price",
  );
  const specsError = getFieldError(
    formik.touched,
    formik.errors,
    "specificationsJson",
  );

  const isAuction =
    formik.values.listing_type === "AUCTION" ||
    formik.values.listing_type === "AUCTION_WITH_BUY_NOW";

  const activeAlert =
    feedback ??
    (loadError
      ? {
          type: "error" as const,
          message: getRtkErrorMessage(loadError, "Failed to load product."),
        }
      : null);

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
          actions={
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
                disabled={isLoading || formik.isSubmitting}
                leftIcon={<Save className="w-3.5 h-3.5" strokeWidth={2} />}
              >
                {formik.isSubmitting
                  ? "Saving..."
                  : isEdit
                    ? "Save Changes"
                    : "Save Product"}
              </Button>
            </>
          }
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
                  label="Category ID (UUID)"
                  error={categoryError}
                >
                  <TextInput
                    id="product-category"
                    name="category_id"
                    type="text"
                    placeholder="e.g. 11111111-1111-1111-1111-111111111111"
                    className="font-mono text-xs"
                    value={formik.values.category_id}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(categoryError)}
                  />
                </FormField>

                <FormField id="product-listing-type" label="Listing type">
                  <Select
                    id="product-listing-type"
                    name="listing_type"
                    options={LISTING_TYPE_OPTIONS}
                    value={formik.values.listing_type}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </FormField>

                <FormField id="product-status" label="Status">
                  <Select
                    id="product-status"
                    name="status"
                    options={
                      isEdit ? EDIT_STATUS_OPTIONS : CREATE_STATUS_OPTIONS
                    }
                    value={formik.values.status}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </FormField>

                <FormField id="product-stock" label="Stock" error={stockError}>
                  <TextInput
                    id="product-stock"
                    name="stock"
                    type="number"
                    min={0}
                    step={1}
                    value={formik.values.stock}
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
                      id="product-reserve-price"
                      label="Reserve price (optional)"
                      error={reserveError}
                    >
                      <TextInput
                        id="product-reserve-price"
                        name="reserve_price"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="e.g. 400.00"
                        value={formik.values.reserve_price}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        hasError={Boolean(reserveError)}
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
                  label="Specifications (JSON object)"
                  error={specsError}
                  className="md:col-span-2"
                >
                  <Textarea
                    id="product-specifications"
                    name="specificationsJson"
                    rows={4}
                    className="font-mono text-xs"
                    placeholder='{"storage": "512GB", "color": "Titanium Black"}'
                    value={formik.values.specificationsJson}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(specsError)}
                  />
                </FormField>
              </div>
            </Card>

            <ProductImagesSection
              productId={isEdit ? productId : undefined}
              fallbackImages={loadedProduct?.images}
              queuedImages={queuedImages}
              onQueuedImagesChange={setQueuedImages}
            />
          </>
        )}
      </div>
    </form>
  );
}

