"use client";

import { useFormStatus } from "react-dom";
import { Spinner, buttonClass } from "../ui";

export default function SubmitButton({ children, variant = "primary", size = "md", className, pendingText = "Please wait…" }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClass({ variant, size, className })}>
      {pending && <Spinner />}
      {pending ? pendingText : children}
    </button>
  );
}
