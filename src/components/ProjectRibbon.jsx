const ITEMS = Array.from({ length: 8 }, () => "This is a college project");

/** Site-wide scrolling notice. The list is rendered twice so the loop is seamless. */
export default function ProjectRibbon() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-brand-600 via-brand-500 to-accent-400 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
      <p className="sr-only">This is a college project.</p>
      <div className="flex w-max animate-marquee motion-reduce:animate-none" aria-hidden>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {ITEMS.map((text, i) => (
              <span key={i} className="flex items-center gap-6 px-6 whitespace-nowrap">
                {text}
                <span className="text-white/60">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
