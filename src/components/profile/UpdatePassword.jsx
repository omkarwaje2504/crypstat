"use client";

import { useActionState } from "react";
import { changePasswordAction } from "@/actions/auth";
import SubmitButton from "../auth/SubmitButton";
import { Alert, Card, Field, Input } from "../ui";

export default function UpdatePassword() {
  const [state, action] = useActionState(changePasswordAction, null);
  return (
    <Card className="max-w-xl p-6 sm:p-8">
      <h2 className="text-lg font-semibold">Change password</h2>
      <p className="mt-1 text-sm text-slate-500">After changing it you&apos;ll be signed out and asked to log in again.</p>
      <form action={action} className="mt-6 space-y-5">
        <Field label="Current password" htmlFor="current">
          <Input type="password" id="current" name="current" autoComplete="current-password" required />
        </Field>
        <Field label="New password" htmlFor="next" hint="At least 8 characters.">
          <Input type="password" id="next" name="next" autoComplete="new-password" minLength={8} required />
        </Field>
        <Field label="Confirm new password" htmlFor="confirm">
          <Input type="password" id="confirm" name="confirm" autoComplete="new-password" minLength={8} required />
        </Field>
        <Alert>{state?.error}</Alert>
        <SubmitButton pendingText="Updating…">Update password</SubmitButton>
      </form>
    </Card>
  );
}
