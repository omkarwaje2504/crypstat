"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteBlogPostAction, settleWithdrawalAction } from "@/actions/admin";
import { Button } from "../ui";

export function DeletePostButton({ id }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="soft_danger"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this post permanently?")) return;
        start(async () => {
          await deleteBlogPostAction(id);
          router.refresh();
        });
      }}
    >
      {pending ? "Deleting…" : "Delete"}
    </Button>
  );
}

export function SettleWithdrawalButtons({ id }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const settle = (outcome) =>
    start(async () => {
      await settleWithdrawalAction(id, outcome);
      router.refresh();
    });
  return (
    <div className="flex gap-2">
      <Button variant="soft_success" size="sm" disabled={pending} onClick={() => settle("completed")}>
        Mark paid
      </Button>
      <Button variant="soft_danger" size="sm" disabled={pending} onClick={() => confirm("Reject and refund this withdrawal to the user's wallet?") && settle("failed")}>
        Reject &amp; refund
      </Button>
    </div>
  );
}
