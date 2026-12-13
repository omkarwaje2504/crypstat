import Footer from "@/components/Footer";
import { Card, Container } from "@/components/ui";

export const metadata = { title: "Contact" };

const CARDS = [
  {
    title: "Call us",
    text: "Talk to our team for help with your account or trades.",
    value: "+91 7057630401",
    href: "tel:+917057630401",
    icon: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  },
  {
    title: "Email support",
    text: "Write to us any time. We usually reply within a day.",
    value: "omkarwaje2504@gmail.com",
    href: "mailto:omkarwaje2504@gmail.com",
    icon: <path d="M3 6h18v12H3zM3 7l9 6 9-6" />,
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="relative isolate py-24">
        <div className="absolute left-1/2 top-0 -z-10 h-80 w-[700px] -translate-x-1/2 rounded-full bg-brand-600/20 blur-[110px]" />
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Ready to support</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Anything unclear or need help?</h1>
            <p className="mt-5 text-lg text-slate-400">Relax, we are here to support you 24/7.</p>
          </div>
          <div className="mx-auto mt-16 grid max-w-3xl gap-6 md:grid-cols-2">
            {CARDS.map((c) => (
              <Card key={c.title} className="p-8 text-center transition hover:border-brand-500/30">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/30">
                  <svg viewBox="0 0 24 24" className="h-6 w-6 text-brand-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
                    {c.icon}
                  </svg>
                </div>
                <h2 className="mt-6 text-xl font-semibold">{c.title}</h2>
                <p className="mt-2 text-sm text-slate-400">{c.text}</p>
                <a href={c.href} className="mt-5 inline-block font-semibold text-brand-300 hover:text-brand-400">
                  {c.value}
                </a>
              </Card>
            ))}
          </div>
        </Container>
      </section>
      <Footer />
    </>
  );
}
