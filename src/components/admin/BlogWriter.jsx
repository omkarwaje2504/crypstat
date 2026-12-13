"use client";

/* eslint-disable @next/next/no-img-element -- data URL preview */
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { createBlogPostAction } from "@/actions/admin";
import { MAX_IMAGE_BYTES } from "@/lib/images";
import { Alert, Button, Card, Field, Input, Spinner, cx, inputClass } from "../ui";

export default function BlogWriter() {
  const router = useRouter();
  const formRef = useRef(null);
  const [image, setImage] = useState("");
  const [content, setContent] = useState("");
  const [preview, setPreview] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [pending, start] = useTransition();

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_IMAGE_BYTES) {
      e.target.value = "";
      setImage("");
      return setMsg({ text: "File size must be 1 MB or smaller.", ok: false });
    }
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(f);
  };

  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!image) return setMsg({ text: "Select a cover image to upload", ok: false });
    start(async () => {
      const res = await createBlogPostAction({ title: fd.get("title"), description: fd.get("description"), content, image });
      if (res.error) return setMsg({ text: res.error, ok: false });
      formRef.current?.reset();
      setImage("");
      setContent("");
      setPreview(false);
      setMsg({ text: res.message, ok: true });
      router.refresh();
    });
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold">New post</h2>
      <form ref={formRef} onSubmit={submit} className="mt-6 space-y-5">
        <Field label="Title" htmlFor="post-title">
          <Input id="post-title" type="text" name="title" required minLength={3} maxLength={200} placeholder="What happened in the market this week?" />
        </Field>
        <Field label="Summary" htmlFor="post-desc" hint="Shown on the blog list. Optional.">
          <Input id="post-desc" type="text" name="description" maxLength={500} placeholder="One or two sentences" />
        </Field>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">Content</span>
            <div className="inline-flex rounded-lg bg-white/[0.04] p-0.5 ring-1 ring-inset ring-white/5">
              {[
                [false, "Write"],
                [true, "Preview"],
              ].map(([p, label]) => (
                <button key={label} type="button" onClick={() => setPreview(p)} className={cx("rounded-md px-3 py-1 text-xs font-semibold cursor-pointer", preview === p ? "bg-white/10 text-white" : "text-slate-400")}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          {preview ? (
            <div className="prose-blog min-h-[320px] rounded-xl bg-ink-900/80 p-5 ring-1 ring-inset ring-white/10" dangerouslySetInnerHTML={{ __html: content || "<p>Nothing to preview yet.</p>" }} />
          ) : (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={14}
              required
              placeholder={"Write plain text (a blank line starts a new paragraph) or HTML such as <h2>, <p>, <ul>, <a>, <strong>.\nContent is sanitized when you publish."}
              className={cx(inputClass, "font-mono text-sm leading-relaxed")}
            />
          )}
        </div>
        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-300">Cover image</span>
          <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-white/15 p-4 transition hover:border-brand-400/50">
            {image ? <img src={image} alt="Cover preview" className="h-16 w-28 rounded-lg object-cover" /> : <span className="flex h-16 w-28 items-center justify-center rounded-lg bg-white/5 text-xs text-slate-500">No image</span>}
            <span className="text-sm">
              <span className="block font-medium text-slate-200">{image ? "Change image" : "Choose an image"}</span>
              <span className="text-xs text-slate-500">JPG, PNG or WEBP, up to 1 MB</span>
            </span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} className="sr-only" />
          </label>
        </div>
        <Alert tone={msg.ok ? "success" : "error"}>{msg.text}</Alert>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner />}
          {pending ? "Publishing…" : "Publish post"}
        </Button>
      </form>
    </Card>
  );
}
