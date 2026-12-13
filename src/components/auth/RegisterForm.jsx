"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/actions/auth";
import { Alert, Field, Input } from "../ui";
import SubmitButton from "./SubmitButton";

export default function RegisterForm() {
  const [state, action] = useActionState(registerAction, null);
  return (
    <div className="space-y-6">
      <form action={action} className="space-y-5">
        <Field label="Full name" htmlFor="name">
          <Input id="name" name="name" type="text" autoComplete="name" required pattern="^[a-zA-Z]{2,}(?: [a-zA-Z]+)*$" title="Letters only" placeholder="Your name" />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
        </Field>
        <Field label="Password" htmlFor="password" hint="At least 8 characters.">
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="••••••••" />
        </Field>
        <Alert>{state?.error}</Alert>
        <SubmitButton size="lg" className="w-full" pendingText="Creating account…">
          Create account
        </SubmitButton>
      </form>
      <p className="text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-300 hover:text-brand-400">
          Log in
        </Link>
      </p>
    </div>
  );
}
