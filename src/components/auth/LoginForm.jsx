"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/actions/auth";
import { Alert, Field, Input } from "../ui";
import SubmitButton from "./SubmitButton";

export default function LoginForm({ notice }) {
  const [state, action] = useActionState(loginAction, null);
  return (
    <div className="space-y-6">
      <Alert tone="success">{notice}</Alert>
      <form action={action} className="space-y-5">
        <Field label="Email" htmlFor="email">
          <Input type="email" id="email" name="email" autoComplete="email" required placeholder="you@example.com" />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input type="password" id="password" name="password" autoComplete="current-password" required placeholder="••••••••" />
        </Field>
        <Alert>{state?.error}</Alert>
        <SubmitButton size="lg" className="w-full" pendingText="Logging in…">
          Log in
        </SubmitButton>
      </form>
      <p className="text-center text-sm text-slate-400">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-brand-300 hover:text-brand-400">
          Create one
        </Link>
      </p>
    </div>
  );
}
