/* eslint-disable @next/next/no-img-element -- cover images are stored as data URLs */
import Link from "next/link";
import Footer from "@/components/Footer";
import { Card, Container, EmptyState } from "@/components/ui";
import { getBlogPosts } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Blog" };

export default async function BlogPage() {
  const posts = await getBlogPosts();
  const [featured, ...rest] = posts;

  return (
    <>
      <section className="relative isolate py-16 sm:py-20">
        <div className="absolute left-1/2 top-0 -z-10 h-80 w-[700px] -translate-x-1/2 rounded-full bg-brand-600/20 blur-[110px]" />
        <Container className="space-y-14">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">The Crypstat blog</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-6xl">Market insights</h1>
            <p className="mt-5 text-lg text-slate-400">
              Understanding the world of cryptocurrency: the benefits, the risks and where digital currency is heading.
            </p>
          </div>

          {!featured ? (
            <Card>
              <EmptyState title="No posts yet">Check back soon for our first market update.</EmptyState>
            </Card>
          ) : (
            <>
              <Link href={`/blog/${featured.slug}`} className="group block">
                <Card className="grid overflow-hidden transition group-hover:border-brand-500/30 lg:grid-cols-2">
                  <div className="aspect-[16/9] overflow-hidden lg:aspect-auto">
                    <img src={featured.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-col justify-center gap-4 p-8 lg:p-12">
                    <span className="w-fit rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-300 ring-1 ring-brand-500/25">Latest</span>
                    <h2 className="text-2xl font-bold leading-tight group-hover:text-brand-200 sm:text-3xl">{featured.title}</h2>
                    {featured.description && <p className="text-slate-400">{featured.description}</p>}
                    <p className="text-sm text-slate-500">{formatDate(featured.createdAt)}</p>
                  </div>
                </Card>
              </Link>

              {rest.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p) => (
                    <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                      <Card className="flex h-full flex-col overflow-hidden transition group-hover:border-brand-500/30">
                        <div className="aspect-[16/9] overflow-hidden">
                          <img src={p.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        </div>
                        <div className="flex flex-1 flex-col gap-2 p-6">
                          <p className="text-xs text-slate-500">{formatDate(p.createdAt)}</p>
                          <h2 className="text-lg font-semibold leading-snug group-hover:text-brand-200">{p.title}</h2>
                          {p.description && <p className="line-clamp-3 text-sm text-slate-400">{p.description}</p>}
                          <span className="mt-auto pt-3 text-sm font-semibold text-brand-300">Read more →</span>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </Container>
      </section>
      <Footer />
    </>
  );
}
