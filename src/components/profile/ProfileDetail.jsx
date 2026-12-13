"use client";

/* eslint-disable @next/next/no-img-element -- data URL preview */
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { updateAvatarAction, updateProfileAction } from "@/actions/profile";
import { INDIAN_STATES } from "@/lib/states";
import { MAX_IMAGE_BYTES } from "@/lib/images";
import { formatDate } from "@/lib/format";
import SubmitButton from "../auth/SubmitButton";
import Avatar from "../Avatar";
import { Alert, Button, Card, Field, Input, Select, Spinner } from "../ui";

export default function ProfileDetail({ user }) {
  const router = useRouter();
  const [state, action] = useActionState(updateProfileAction, null);
  const [preview, setPreview] = useState("");
  const [photoMsg, setPhotoMsg] = useState({ text: "", ok: false });
  const [uploading, startUpload] = useTransition();

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_IMAGE_BYTES) {
      setPreview("");
      return setPhotoMsg({ text: "File size must be 1 MB or smaller.", ok: false });
    }
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(f);
    setPhotoMsg({ text: "", ok: false });
  };

  const upload = () => {
    if (!preview) return setPhotoMsg({ text: "Please select an image first.", ok: false });
    startUpload(async () => {
      const res = await updateAvatarAction(preview);
      setPhotoMsg({ text: res.error ?? res.message, ok: !res.error });
      if (res.ok) {
        setPreview("");
        router.refresh();
      }
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="h-fit overflow-hidden lg:order-2">
        <div className="h-24 bg-gradient-to-r from-brand-600/60 via-brand-500/40 to-accent-400/40" />
        <div className="-mt-12 px-6 pb-6 text-center">
          <div className="mx-auto w-fit rounded-full ring-4 ring-ink-850">
            <Avatar src={preview || user.imageUrl} name={user.firstName} className="h-24 w-24 text-3xl" />
          </div>
          <h2 className="mt-4 text-xl font-semibold capitalize">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-sm text-slate-400">{user.email}</p>
          {user.contact && <p className="text-sm text-slate-500">{user.contact}</p>}
          <p className="mt-2 text-xs text-slate-600">Member since {formatDate(user.createdAt)}</p>

          <div className="mt-6 space-y-3 border-t border-white/5 pt-6 text-left">
            <p className="text-sm font-medium text-slate-300">Profile photo</p>
            <label
              htmlFor="avatar"
              className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-white/15 px-4 py-5 text-center transition hover:border-brand-400/50 hover:bg-white/[0.02]"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-slate-500" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M12 16V4m0 0-4 4m4-4 4 4M4 20h16" />
              </svg>
              <span className="text-sm font-medium text-slate-200">{preview ? "Choose another image" : "Choose an image"}</span>
              <span className="text-xs text-slate-500">JPG, PNG, WEBP or GIF, up to 1 MB</span>
            </label>
            <input type="file" id="avatar" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={onFile} />
            <Alert tone={photoMsg.ok ? "success" : "error"}>{photoMsg.text}</Alert>
            <Button onClick={upload} disabled={uploading || !preview} variant="secondary" className="w-full">
              {uploading && <Spinner />}
              {uploading ? "Uploading…" : "Save photo"}
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 sm:p-8 lg:col-span-2">
        <form className="space-y-8" action={action}>
          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold">General information</h2>
              <p className="text-sm text-slate-500">Your name and contact details.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="First name" htmlFor="firstName">
                <Input id="firstName" name="firstName" defaultValue={user.firstName} required pattern="^[a-zA-Z]{2,}(?: [a-zA-Z]+)*$" placeholder="First name" />
              </Field>
              <Field label="Last name" htmlFor="lastName">
                <Input id="lastName" name="lastName" defaultValue={user.lastName} pattern="^[a-zA-Z]{2,}(?: [a-zA-Z]+)*$" placeholder="Last name" />
              </Field>
              <Field label="Birthdate" htmlFor="birthdate">
                <Input type="date" id="birthdate" name="birthdate" defaultValue={user.birthdate} className="[color-scheme:dark]" />
              </Field>
              <Field label="Gender" htmlFor="gender">
                <Select id="gender" name="gender" defaultValue={user.gender}>
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Select>
              </Field>
              <Field label="Email" htmlFor="email" hint="Email can't be changed.">
                <Input id="email" type="email" value={user.email} readOnly disabled />
              </Field>
              <Field label="Mobile number" htmlFor="contact">
                <Input id="contact" name="contact" defaultValue={user.contact} inputMode="numeric" pattern="^\d{10}$" title="10 digit mobile number" placeholder="9876543210" />
              </Field>
            </div>
          </section>

          <section className="space-y-5 border-t border-white/5 pt-8">
            <div>
              <h2 className="text-lg font-semibold">Address</h2>
              <p className="text-sm text-slate-500">Where you live.</p>
            </div>
            <Field label="Street address" htmlFor="address">
              <Input id="address" name="address" defaultValue={user.address} maxLength={300} placeholder="House no, street, area" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="City" htmlFor="city">
                <Input id="city" name="city" defaultValue={user.city} pattern="^[a-zA-Z]+(?:[\s\-][a-zA-Z]+)*$" placeholder="City" />
              </Field>
              <Field label="State" htmlFor="state">
                <Select id="state" name="state" defaultValue={user.state}>
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="PIN code" htmlFor="pincode">
                <Input id="pincode" name="pincode" defaultValue={user.pincode} inputMode="numeric" pattern="^\d{6}$" title="6 digit PIN code" placeholder="411001" />
              </Field>
            </div>
          </section>

          <div className="flex flex-col gap-4 border-t border-white/5 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="sm:flex-1">
              <Alert>{state?.error}</Alert>
              <Alert tone="success">{state?.ok ? state.message : null}</Alert>
            </div>
            <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
          </div>
        </form>
      </Card>
    </div>
  );
}
