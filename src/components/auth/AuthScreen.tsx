"use client";

import { useState } from "react";
import { Form, Formik } from "formik";
import { LogIn, UserPlus } from "lucide-react";
import {
  Alert,
  BrandLogo,
  Button,
  Card,
  FormField,
  PasswordInput,
  TextInput,
} from "@/components/ui";
import { getFieldError, loginSchema, registerSchema } from "@/lib/validation";
import {
  useLoginMutation,
  useRegisterAccountMutation,
} from "@/store/api/authApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";

type AuthMode = "login" | "register";

function LoginForm({ onError }: { onError: (message: string | null) => void }) {
  const [login] = useLoginMutation();

  return (
    <Formik
      initialValues={{ email: "", password: "" }}
      validationSchema={loginSchema}
      onSubmit={async (values, { setSubmitting }) => {
        onError(null);
        try {
          await login({
            email: values.email.trim(),
            password: values.password,
          }).unwrap();
        } catch (err) {
          onError(getRtkErrorMessage(err, "Failed to sign in."));
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {(formik) => {
        const emailError = getFieldError(
          formik.touched,
          formik.errors,
          "email",
        );
        const passwordError = getFieldError(
          formik.touched,
          formik.errors,
          "password",
        );

        return (
          <Form className="space-y-4" noValidate>
      <FormField id="login-email" label="Email" error={emailError}>
        <TextInput
          id="login-email"
          name="email"
          type="email"
          placeholder="e.g. vaibhav1262002@gmail.com"
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          hasError={Boolean(emailError)}
        />
      </FormField>

      <FormField id="login-password" label="Password" error={passwordError}>
        <PasswordInput
          id="login-password"
          name="password"
          placeholder="Enter password"
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          hasError={Boolean(passwordError)}
        />
      </FormField>

      <Button
        type="submit"
        variant="primary"
        disabled={formik.isSubmitting}
        className="w-full justify-center mt-2"
        leftIcon={<LogIn className="w-4 h-4" />}
      >
        {formik.isSubmitting ? "Signing in..." : "Sign In"}
      </Button>
          </Form>
        );
      }}
    </Formik>
  );
}

function RegisterForm({
  onError,
}: {
  onError: (message: string | null) => void;
}) {
  const [registerAccount] = useRegisterAccountMutation();

  return (
    <Formik
      initialValues={{
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      }}
      validationSchema={registerSchema}
      onSubmit={async (values, { setSubmitting }) => {
        onError(null);
        try {
          await registerAccount({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
          }).unwrap();
        } catch (err) {
          onError(getRtkErrorMessage(err, "Failed to register account."));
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
          <Form className="space-y-4" noValidate>
      <FormField id="register-name" label="Full name" error={nameError}>
        <TextInput
          id="register-name"
          name="name"
          type="text"
          placeholder="e.g. Rahul Sharma"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          hasError={Boolean(nameError)}
        />
      </FormField>

      <FormField id="register-email" label="Email" error={emailError}>
        <TextInput
          id="register-email"
          name="email"
          type="email"
          placeholder="e.g. rahul@example.com"
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          hasError={Boolean(emailError)}
        />
      </FormField>

      <FormField id="register-password" label="Password" error={passwordError}>
        <PasswordInput
          id="register-password"
          name="password"
          placeholder="Enter password (min 8 chars)"
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          hasError={Boolean(passwordError)}
        />
      </FormField>

      <FormField
        id="register-confirm-password"
        label="Confirm Password"
        error={confirmError}
      >
        <PasswordInput
          id="register-confirm-password"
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

      <Button
        type="submit"
        variant="primary"
        disabled={formik.isSubmitting}
        className="w-full justify-center mt-2"
        leftIcon={<UserPlus className="w-4 h-4" />}
      >
        {formik.isSubmitting ? "Creating account..." : "Create Account"}
      </Button>
          </Form>
        );
      }}
    </Formik>
  );
}

/**
 * Themed authentication screen using Formik + Yup and RTK Query mutations.
 */
export function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [serverError, setServerError] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setServerError(null);
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <Card variant="panel" className="w-full max-w-[440px] p-7">
        <div className="flex items-center gap-3 mb-6">
          <BrandLogo size={40} />
          <div>
            <h1 className="text-[19px] font-bold text-ink leading-tight">
              {mode === "login" ? "Welcome Back" : "Create Buyer Account"}
            </h1>
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              {mode === "login"
                ? "Sign in with your email and password"
                : "Register a new buyer account"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-surface-muted mb-5">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`h-8 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
              mode === "login"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`h-8 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
              mode === "register"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Register
          </button>
        </div>

        {serverError && (
          <Alert variant="error" className="mb-4">
            {serverError}
          </Alert>
        )}

        {mode === "login" ? (
          <LoginForm onError={setServerError} />
        ) : (
          <RegisterForm onError={setServerError} />
        )}
      </Card>
    </div>
  );
}
