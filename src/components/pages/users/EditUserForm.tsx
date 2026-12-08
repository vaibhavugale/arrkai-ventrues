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
  Select,
  TextInput,
} from "@/components/ui";
import { editUserSchema, getFieldError } from "@/lib/validation";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useGetUserByIdQuery,
  useUpdateUserMutation,
} from "@/store/api/usersApi";
import { useAppSelector } from "@/store/hooks";
import type { UserResponse, UserRole } from "@/types/api";

const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: "Buyer", value: "BUYER" },
  { label: "Admin", value: "ADMIN" },
];

const STATUS_OPTIONS = [
  { label: "Active", value: "true" },
  { label: "Inactive", value: "false" },
];

export interface EditUserFormProps {
  userId: string;
  onBack?: () => void;
  onUpdated?: (user: UserResponse) => void;
}

/**
 * User edit page view powered by RTK Query and Formik + Yup.
 */
export function EditUserForm({ userId, onBack, onUpdated }: EditUserFormProps) {
  const router = useRouter();
  const handleBack = onBack ?? (() => router.push("/dashboard/users"));
  const currentUser = useAppSelector((state) => state.auth.user);
  const {
    data: targetUser,
    isLoading,
    error: loadError,
  } = useGetUserByIdQuery(userId);
  const [updateUser] = useUpdateUserMutation();

  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const isSelf = currentUser?.id === userId;

  const activeAlert =
    feedback ??
    (loadError
      ? {
          type: "error" as const,
          message: getRtkErrorMessage(loadError, "Failed to load user."),
        }
      : null);

  return (
    <Formik
      enableReinitialize
      initialValues={{
        name: targetUser?.name ?? "",
        role: (targetUser?.role ?? "BUYER") as UserRole,
        isActive: targetUser?.is_active ?? true,
      }}
      validationSchema={editUserSchema}
      onSubmit={async (values, { setSubmitting }) => {
        setFeedback(null);
        try {
          const updated = await updateUser({
            userId,
            payload: {
              name: values.name.trim(),
              role: values.role,
              is_active: values.isActive,
            },
          }).unwrap();
          setFeedback({
            type: "success",
            message: `Updated "${updated.name}" successfully.`,
          });
          onUpdated?.(updated);
        } catch (err) {
          setFeedback({
            type: "error",
            message: getRtkErrorMessage(err, "Failed to update user."),
          });
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {(formik) => {
        const nameError = getFieldError(formik.touched, formik.errors, "name");
        const roleError = getFieldError(formik.touched, formik.errors, "role");

        return (
          <Form className="flex flex-col h-full" noValidate>
      <div className="px-7 pt-5 pb-3 border-b border-edge-divider">
        <Breadcrumb
          items={[
            { label: "Users", onClick: handleBack },
            { label: targetUser?.name ?? "Edit User", active: true },
          ]}
        />
      </div>

      <div className="px-7 pt-4 pb-8">
        <PageHeader
          title="Edit User"
          subtitle={
            targetUser ? targetUser.email : "Update user role and status"
          }
          onBack={handleBack}
          backLabel="Back to users"
          actions={
            <>
              <Button
                variant="secondary"
                onClick={handleBack}
                disabled={formik.isSubmitting}
              >
                Back
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isLoading || formik.isSubmitting || !targetUser}
                leftIcon={<Save className="w-3.5 h-3.5" strokeWidth={2} />}
              >
                {formik.isSubmitting ? "Saving..." : "Save Changes"}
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
          <CardTitle className="mb-6">User Account Details</CardTitle>

          {isLoading ? (
            <p className="text-[13.5px] text-ink-muted">
              Loading user details...
            </p>
          ) : targetUser ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <FormField id="edit-name" label="Full name" error={nameError}>
                <TextInput
                  id="edit-name"
                  name="name"
                  type="text"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  hasError={Boolean(nameError)}
                />
              </FormField>

              <FormField id="edit-email" label="Email">
                <TextInput
                  id="edit-email"
                  type="email"
                  value={targetUser.email}
                  disabled
                />
              </FormField>

              <FormField
                id="edit-role"
                label="Role"
                error={roleError}
                hint={
                  isSelf
                    ? "You cannot demote your own admin account."
                    : undefined
                }
              >
                <Select
                  id="edit-role"
                  name="role"
                  options={ROLE_OPTIONS}
                  value={formik.values.role}
                  disabled={isSelf}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  hasError={Boolean(roleError)}
                />
              </FormField>

              <FormField
                id="edit-status"
                label="Status"
                hint={
                  isSelf
                    ? "You cannot deactivate your own account."
                    : undefined
                }
              >
                <Select
                  id="edit-status"
                  name="isActive"
                  options={STATUS_OPTIONS}
                  value={String(formik.values.isActive)}
                  disabled={isSelf}
                  onChange={(e) =>
                    void formik.setFieldValue(
                      "isActive",
                      e.target.value === "true",
                    )
                  }
                />
              </FormField>

              <FormField id="edit-id" label="User ID">
                <TextInput
                  id="edit-id"
                  type="text"
                  value={targetUser.id}
                  disabled
                  className="font-mono text-xs"
                />
              </FormField>

              <FormField id="edit-updated" label="Last updated">
                <TextInput
                  id="edit-updated"
                  type="text"
                  value={new Date(targetUser.updated_at).toLocaleString()}
                  disabled
                />
              </FormField>
            </div>
          ) : (
            <p className="text-[13.5px] text-ink-muted">User not found.</p>
          )}
        </Card>
      </div>
          </Form>
        );
      }}
    </Formik>
  );
}

