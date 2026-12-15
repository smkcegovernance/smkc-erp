"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/Feedback";
import {
  FormField,
  PasswordInput,
  TextInput,
} from "@/components/common/FormControls";
import type { SupportedLocale } from "@/types/i18n";

interface AdminLoginFormProps {
  locale: SupportedLocale;
  userIdLabel: string;
  userIdPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  signInLabel: string;
  authErrorFallback: string;
  loginEndpoint?: string;
}

export function AdminLoginForm({
  locale,
  userIdLabel,
  userIdPlaceholder,
  passwordLabel,
  passwordPlaceholder,
  signInLabel,
  authErrorFallback,
  loginEndpoint = "/api/auth/login",
}: AdminLoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    if (!username.trim() || !password) {
      setErrorMessage(authErrorFallback);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(loginEndpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: { messageEn?: string; messageMr?: string };
      } | null;

      if (!response.ok || !payload?.ok) {
        const localized =
          locale === "mr"
            ? payload?.error?.messageMr
            : payload?.error?.messageEn;
        setErrorMessage(localized ?? authErrorFallback);
        setPassword("");
        return;
      }

      router.push(`/admin/dashboard?lang=${locale}`);
      router.refresh();
    } catch {
      setErrorMessage(authErrorFallback);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
      noValidate
    >
      {errorMessage ? (
        <Alert variant="error">
          {errorMessage}
        </Alert>
      ) : null}

      <FormField id="admin-user-id" label={userIdLabel}>
        <TextInput
          id="admin-user-id"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder={userIdPlaceholder}
          autoComplete="username"
          disabled={isSubmitting}
        />
      </FormField>

      <FormField id="admin-password" label={passwordLabel}>
        <PasswordInput
          id="admin-password"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={passwordPlaceholder}
          autoComplete="current-password"
          disabled={isSubmitting}
        />
      </FormField>

      <Button
        type="submit"
        variant="primary"
        fullWidth
        disabled={isSubmitting}
      >
        {signInLabel}
      </Button>
    </form>
  );
}
