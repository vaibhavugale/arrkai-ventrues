"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, Formik } from "formik";
import { Save } from "lucide-react";
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  CardTitle,
  FormField,
  PageHeader,
  TextInput,
} from "@/components/ui";
import { categorySchema, getFieldError } from "@/lib/validation";
import {
  useCreateCategoryMutation,
  useGetCategoryByIdQuery,
  useUpdateCategoryMutation,
} from "@/store/api/categoriesApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import { useAppSelector } from "@/store/hooks";

export interface CategoryFormProps {
  categoryId?: string;
}

/**
 * Create/Edit category page view (SUPER_ADMIN only) using Formik + Yup and RTK Query.
 */
export function CategoryForm({ categoryId }: CategoryFormProps) {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const isEdit = Boolean(categoryId);

  const {
    data: loadedCategory,
    isLoading,
    error: loadError,
  } = useGetCategoryByIdQuery(categoryId ?? "", { skip: !categoryId });

  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();

  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const handleBack = () => router.push("/dashboard/masterdata/category");

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col h-full">
        <div className="px-7 pt-5 pb-3 border-b border-edge-divider">
          <Breadcrumb
            items={[
              { label: "Master Data" },
              { label: "Category", onClick: handleBack },
              { label: isEdit ? "Edit" : "New", active: true },
            ]}
          />
        </div>
        <div className="px-7 pt-4 pb-8 space-y-4">
          <PageHeader
            title="Categories"
            subtitle="Super Admin access required"
            onBack={handleBack}
            backLabel="Back to categories"
          />
          <Alert variant="error">
            Only SUPER_ADMIN users can create or edit categories.
          </Alert>
        </div>
      </div>
    );
  }

  const activeAlert =
    feedback ??
    (loadError
      ? {
          type: "error" as const,
          message: getRtkErrorMessage(loadError, "Failed to load category."),
        }
      : null);

  return (
    <Formik
      enableReinitialize
      initialValues={{
        name: loadedCategory?.name ?? "",
        slug: loadedCategory?.slug ?? "",
      }}
      validationSchema={categorySchema}
      onSubmit={async (values, { resetForm, setSubmitting }) => {
        setFeedback(null);
        const trimmedName = values.name.trim();
        const trimmedSlug = values.slug.trim();
        const payload = {
          name: trimmedName,
          ...(isEdit && trimmedSlug ? { slug: trimmedSlug } : {}),
        };

        try {
          if (isEdit && categoryId) {
            const updated = await updateCategory({
              categoryId,
              payload,
            }).unwrap();
            setFeedback({
              type: "success",
              message: `Category "${updated.name}" updated.`,
            });
          } else {
            const created = await createCategory(payload).unwrap();
            resetForm();
            setFeedback({
              type: "success",
              message: `Category "${created.name}" created.`,
            });
          }
        } catch (err) {
          setFeedback({
            type: "error",
            message: getRtkErrorMessage(err, "Failed to save category."),
          });
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {(formik) => {
        const nameError = getFieldError(
          formik.touched,
          formik.errors,
          "name",
          formik.submitCount,
        );
        const slugError = getFieldError(
          formik.touched,
          formik.errors,
          "slug",
          formik.submitCount,
        );

        return (
          <Form className="flex flex-col h-full" noValidate>
      <div className="px-7 pt-5 pb-3 border-b border-edge-divider">
        <Breadcrumb
          items={[
            { label: "Master Data" },
            { label: "Category", onClick: handleBack },
            {
              label: isEdit ? (loadedCategory?.name ?? "Edit") : "New",
              active: true,
            },
          ]}
        />
      </div>

      <div className="px-7 pt-4 pb-8">
        <PageHeader
          title={isEdit ? "Edit Category" : "Create Category"}
          subtitle={
            isEdit
              ? "Update category name or slug"
              : "Add a new product category"
          }
          onBack={handleBack}
          backLabel="Back to categories"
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
                    : "Save Category"}
              </Button>
            </>
          }
        />

        {activeAlert && (
          <Alert variant={activeAlert.type} className="mt-4">
            {activeAlert.message}
          </Alert>
        )}

        <Card className="mt-5 px-7 py-6">
          <CardTitle className="mb-6">Category Details</CardTitle>

          {isLoading ? (
            <p className="text-[13.5px] text-ink-muted">
              Loading category details...
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <FormField id="category-name" label="Name" error={nameError}>
                <TextInput
                  id="category-name"
                  name="name"
                  type="text"
                  placeholder="e.g. Electronics"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  hasError={Boolean(nameError)}
                />
              </FormField>

              {isEdit && (
                <FormField
                  id="category-slug"
                  label="Slug (optional)"
                  error={slugError}
                  hint="Leave blank to keep or regenerate the slug."
                >
                  <TextInput
                    id="category-slug"
                    name="slug"
                    type="text"
                    placeholder="e.g. electronics"
                    className="font-mono text-xs"
                    value={formik.values.slug}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    hasError={Boolean(slugError)}
                  />
                </FormField>
              )}
            </div>
          )}
        </Card>
      </div>
          </Form>
        );
      }}
    </Formik>
  );
}

