"use client";

import { useActionState } from "react";
import { adminLoginAction } from "@/actions/auth";
import SubmitButton from "../auth/SubmitButton";
import { Alert, Field, Input } from "../ui";

export default function AdminLoginForm() {
  const [state, action] = useActionState(adminLoginAction, null);
  return (
    <form className="space-y-5" action={action}>
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="admin@example.com" />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" />
      </Field>
      <Alert>{state?.error}</Alert>
      <SubmitButton className="w-full" pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
