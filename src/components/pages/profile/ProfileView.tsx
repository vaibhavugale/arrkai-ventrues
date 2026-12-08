"use client";

import { useState } from "react";
import { Form, Formik } from "formik";
import { Save } from "lucide-react";
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardTitle,
  FormField,
  PageHeader,
  PasswordInput,
  TextInput,
} from "@/components/ui";
import { getFieldError, profileSchema } from "@/lib/validation";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
} from "@/store/api/usersApi";
import { useAppSelector } from "@/store/hooks";

/**
 * Self-service profile page view powered by RTK Query and Formik + Yup.
 */
export function ProfileView() {
  const authUser = useAppSelector((state) => state.auth.user);
  const { data: profileData } = useGetMyProfileQuery();
  const [updateMyProfile] = useUpdateMyProfileMutation();

  const user = profileData ?? authUser;

  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  return (
    <Formik
      enableReinitialize
      initialValues={{
        name: user?.name ?? "",
        password: "",
        confirmPassword: "",
      }}
      validationSchema={profileSchema}
      onSubmit={async (values, { resetForm, setSubmitting }) => {
        setFeedback(null);
        const trimmedName = values.name.trim();
        const hasNameChange = trimmedName !== (user?.name ?? "");
        const hasPasswordChange = values.password.length > 0;

        if (!hasNameChange && !hasPasswordChange) {
          setFeedback({
            type: "error",
            message: "Update your name or enter a new password to save.",
          });
          setSubmitting(false);
          return;
        }

        try {
          const updated = await updateMyProfile({
            ...(hasNameChange ? { name: trimmedName } : {}),
            ...(hasPasswordChange ? { password: values.password } : {}),
          }).unwrap();

          resetForm({
            values: {
              name: updated.name,
              password: "",
              confirmPassword: "",
            },
          });
          setFeedback({
            type: "success",
            message: "Your profile has been updated.",
          });
        } catch (err) {
          setFeedback({
            type: "error",
            message: getRtkErrorMessage(err, "Failed to update profile."),
          });
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {(formik) => {
        const nameError = getFieldError(formik.touched, formik.errors, "name");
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
        <Breadcrumb items={[{ label: "My Profile", active: true }]} />
      </div>

      <div className="px-7 pt-4 pb-8">
        <PageHeader
          title="My Profile"
          subtitle="Manage your personal account details and password"
          actions={
            <Button
              type="submit"
              variant="primary"
              disabled={formik.isSubmitting}
              leftIcon={<Save className="w-3.5 h-3.5" strokeWidth={2} />}
            >
              {formik.isSubmitting ? "Saving..." : "Save Profile"}
            </Button>
          }
        />

        {feedback && (
          <Alert variant={feedback.type} className="mt-4">
            {feedback.message}
          </Alert>
        )}

        <Card className="mt-5 px-7 py-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <CardTitle>Profile Information</CardTitle>
            {user && (
              <div className="flex items-center gap-2">
                <Badge variant={user.role === "ADMIN" ? "brand" : "neutral"}>
                  {user.role}
                </Badge>
                <Badge variant={user.is_active ? "success" : "danger"}>
                  {user.is_active ? "Active" : "Inactive"}
                </Badge>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <FormField id="profile-name" label="Full name" error={nameError}>
              <TextInput
                id="profile-name"
                name="name"
                type="text"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                hasError={Boolean(nameError)}
              />
            </FormField>

            <FormField id="profile-email" label="Email">
              <TextInput
                id="profile-email"
                type="email"
                value={user?.email ?? ""}
                disabled
              />
            </FormField>

            <FormField
              id="profile-password"
              label="New password (optional)"
              error={passwordError}
            >
              <PasswordInput
                id="profile-password"
                name="password"
                placeholder="Enter new password (min 8 chars)"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                hasError={Boolean(passwordError)}
              />
            </FormField>

            <FormField
              id="profile-confirm-password"
              label="Confirm new password"
              error={confirmError}
            >
              <PasswordInput
                id="profile-confirm-password"
                name="confirmPassword"
                placeholder="Re-enter new password"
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

