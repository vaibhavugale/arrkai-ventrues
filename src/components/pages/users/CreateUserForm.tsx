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
  PasswordInput,
  Select,
  TextInput,
} from "@/components/ui";
import { createUserSchema, getFieldError } from "@/lib/validation";
import { useAdminCreateUserMutation } from "@/store/api/authApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import type { UserResponse, UserRole } from "@/types/api";

interface CreateUserFormValues {
  name: string;
  email: string;
  role: UserRole;
  status: "Active" | "Inactive";
  password: string;
  confirmPassword: string;
}

const INITIAL_VALUES: CreateUserFormValues = {
  name: "",
  email: "",
  role: "BUYER",
  status: "Active",
  password: "",
  confirmPassword: "",
};

const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: "Buyer", value: "BUYER" },
  { label: "Admin", value: "ADMIN" },
];

const STATUS_OPTIONS: ("Active" | "Inactive")[] = ["Active", "Inactive"];

export interface CreateUserFormProps {
  onBack?: () => void;
  onCreated?: (user: UserResponse) => void;
}

/**
 * Admin user creation page view with Formik + Yup validation and RTK Query mutation.
 */
export function CreateUserForm({ onBack, onCreated }: CreateUserFormProps) {
  const router = useRouter();
  const handleBack = onBack ?? (() => router.push("/dashboard/users"));
  const [adminCreateUser] = useAdminCreateUserMutation();
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  return (
    <Formik<CreateUserFormValues>
      initialValues={INITIAL_VALUES}
      validationSchema={createUserSchema}
      onSubmit={async (values, { resetForm, setSubmitting }) => {
        setFeedback(null);
        try {
          const created = await adminCreateUser({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
            role: values.role,
            isActive: values.status === "Active",
          }).unwrap();

          resetForm();
          setFeedback({
            type: "success",
            message: `User "${created.name}" (${created.role}) created.`,
          });
          onCreated?.(created);
        } catch (err) {
          setFeedback({
            type: "error",
            message: getRtkErrorMessage(err, "Failed to create user."),
          });
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {(formik) => {
        const nameError = getFieldError(formik.touched, formik.errors, "name");
        const emailError = getFieldError(
          formik.touched,
          formik.errors,
          "email",
        );
        const roleError = getFieldError(formik.touched, formik.errors, "role");
        const statusError = getFieldError(
          formik.touched,
          formik.errors,
          "status",
        );
        const passwordError = getFieldError(
          formik.touched,
          formik.errors,
          "password",
        );
        const confirmError = getFieldError(
          formik.touched,
          formik.errors,
          "confirmPassword",
        );

        return (
          <Form className="flex flex-col h-full" noValidate>
      <div className="px-7 pt-5 pb-3 border-b border-edge-divider">
        <Breadcrumb
          items={[
            { label: "Users", onClick: handleBack },
            { label: "New", active: true },
          ]}
        />
      </div>

      <div className="px-7 pt-4 pb-8">
        <PageHeader
          title="Create User"
          subtitle="Register a new user and configure role and status"
          onBack={handleBack}
          backLabel="Back to users"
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
                disabled={formik.isSubmitting}
                leftIcon={<Save className="w-3.5 h-3.5" strokeWidth={2} />}
              >
                {formik.isSubmitting ? "Creating..." : "Create User"}
              </Button>
            </>
          }
        />

        {feedback && (
          <Alert variant={feedback.type} className="mt-4">
            {feedback.message}
          </Alert>
        )}

        <Card className="mt-5 px-7 py-6">
          <CardTitle className="mb-6">User Profile Details</CardTitle>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <FormField id="create-name" label="Full name" error={nameError}>
              <TextInput
                id="create-name"
                name="name"
                type="text"
                placeholder="e.g. Rahul Sharma"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                hasError={Boolean(nameError)}
              />
            </FormField>

            <FormField id="create-email" label="Email" error={emailError}>
              <TextInput
                id="create-email"
                name="email"
                type="email"
                placeholder="e.g. rahul@example.com"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                hasError={Boolean(emailError)}
              />
            </FormField>

            <FormField id="create-role" label="Role" error={roleError}>
              <Select
                id="create-role"
                name="role"
                options={ROLE_OPTIONS}
                value={formik.values.role}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                hasError={Boolean(roleError)}
              />
            </FormField>

            <FormField id="create-status" label="Status" error={statusError}>
              <Select
                id="create-status"
                name="status"
                options={STATUS_OPTIONS}
                value={formik.values.status}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                hasError={Boolean(statusError)}
              />
            </FormField>

            <FormField
              id="create-password"
              label="Password"
              error={passwordError}
            >
              <PasswordInput
                id="create-password"
                name="password"
                placeholder="Enter password (min 8 chars)"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                hasError={Boolean(passwordError)}
              />
            </FormField>

            <FormField
              id="create-confirm-password"
              label="Confirm Password"
              error={confirmError}
            >
              <PasswordInput
                id="create-confirm-password"
                name="confirmPassword"
                placeholder="Re-enter password"
                showLabel="Show confirm password"
                hideLabel="Hide confirm password"
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                hasError={Boolean(confirmError)}
              />
            </FormField>
          </div>
        </Card>
      </div>
          </Form>
        );
      }}
    </Formik>
  );
}

