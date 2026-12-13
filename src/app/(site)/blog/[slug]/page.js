/* eslint-disable @next/next/no-img-element -- cover images are stored as data URLs */
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import Footer from "@/components/Footer";
import { Container } from "@/components/ui";
import { formatDate } from "@/lib/format";

const getPost = cache(async (slug) => {
  const [post] = await db.select().from(schema.blogPosts).where(eq(schema.blogPosts.slug, slug)).limit(1);
  return post ?? null;
});

export async function generateMetadata({ params }) {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.description } : { title: "Post not found" };
}

export default async function BlogPostPage({ params }) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const words = post.content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));

  return (
    <>
      <article className="relative isolate pb-20 pt-12">
        <div className="absolute left-1/2 top-0 -z-10 h-80 w-[700px] -translate-x-1/2 rounded-full bg-brand-600/15 blur-[110px]" />
        <Container className="max-w-3xl">
          <Link href="/blog" className="text-sm font-medium text-slate-400 hover:text-white">
            ← All posts
          </Link>
          <header className="mt-8 space-y-5">
            <p className="text-sm text-brand-300">
              {formatDate(post.createdAt)} · {minutes} min read
            </p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">{post.title}</h1>
            {post.description && <p className="text-lg text-slate-400">{post.description}</p>}
          </header>
          <img src={post.image} alt="" className="mt-10 w-full rounded-3xl border border-white/10" />
          {/* Content is sanitized with sanitize-html when the admin saves it. */}
          <div className="prose-blog mt-10 text-lg" dangerouslySetInnerHTML={{ __html: post.content }} />
          <p className="mt-12 rounded-2xl bg-white/[0.03] p-5 text-sm text-slate-500 ring-1 ring-white/5">
            This article is for information only and is not financial advice. Crypto assets are highly volatile.
          </p>
        </Container>
      </article>
      <Footer />
    </>
  );
}
