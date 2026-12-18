"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { socialAccounts } from "@/components/ui/social-links";
import { scrollToTop } from "@/components/providers/smooth-scroll";
import { useLanguage } from "@/components/providers/language-provider";
import { setFooterRevealed, useFooterRevealed } from "@/lib/footer-reveal";
import { navRoutes, siteConfig } from "@/lib/data/site";
import { cn } from "@/lib/utils";

/** Rise-from-below wrapper: the mask is the parent, the child does the moving. */
function Rise({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  /** Seconds. */
  delay?: number;
  className?: string;
}) {
  return (
    <span className={cn("block overflow-hidden", className)}>
      <span
        className="footer-rise block"
        style={{ "--rise-delay": `${delay}s` } as CSSProperties}
      >
        {children}
      </span>
    </span>
  );
}

/**
 * Full-height footer revealed like a curtain.
 *
 * The panel is fixed behind the page, and an equally tall spacer in the flow
 * gives it scroll room; the page then slides up off it instead of pushing it
 * down. An observer on that spacer flips `data-footer-reveal`, which is what
 * drives the staged rise of the contents.
 */
export function SiteFooter() {
  const { t, locale, toggleLocale } = useLanguage();
  const year = new Date().getFullYear();

  const spacerRef = useRef<HTMLDivElement>(null);
  const revealed = useFooterRevealed();

  useEffect(() => {
    const node = spacerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => setFooterRevealed(entry.intersectionRatio > 0.03),
      { threshold: [0, 0.03, 0.12, 0.4] },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Scroll room for the panel behind it   never painted. `dvh` and not
          `svh`: the panel below is sized by the viewport itself, so anything
          shorter leaves a strip of page permanently covering its top. */}
      <div ref={spacerRef} aria-hidden className="h-dvh shrink-0" />

      {/* `inset-0` rather than a viewport-height unit: the panel then measures
          exactly one frame on every device, with no seam at the edges. */}
      <footer
        data-footer-reveal={revealed ? "in" : "out"}
        className="grain bg-ink text-canvas fixed inset-0 z-0 flex flex-col overflow-hidden"
      >
        {/* Soft brand wash behind the wordmark */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-[radial-gradient(120%_100%_at_50%_100%,rgba(12,87,82,0.4),transparent_66%)]"
        />

        {/* ── Address & actions ─────────────────────────────────────── */}
        <div className="container-eiden relative z-2 shrink-0 pt-[clamp(3.5rem,8svh,7rem)]">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
            <div className="max-w-2xl">
              <Rise>
                <h2 className="text-[clamp(1.75rem,4.4vw,3.5rem)] leading-[1.02] font-medium">
                  {t.footer.tagline}
                </h2>
              </Rise>

              <Rise delay={0.1} className="mt-[clamp(1.25rem,3.5svh,2rem)]">
                {/* Two lines, not two pills: the call drawn like a dimension
                    line that reaches for its arrowhead, the address as itself. */}
                <span className="flex flex-col items-start gap-x-10 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href={siteConfig.bookingUrl}
                    className="group text-canvas hover:text-gold focus-visible:outline-gold inline-flex items-center gap-4 py-1 text-[clamp(1.25rem,2vw,1.5rem)] font-medium tracking-[-0.01em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    {t.footer.bookCall}
                    <span
                      aria-hidden
                      className="bg-gold relative h-px w-10 transition-[width] duration-500 ease-[var(--ease-brand)] group-hover:w-20 motion-reduce:transition-none"
                    >
                      <span className="border-gold absolute top-1/2 right-0 size-2 -translate-y-1/2 rotate-45 border-t border-r" />
                    </span>
                  </Link>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    aria-label={`${t.footer.email}: ${siteConfig.email}`}
                    className="group text-canvas/60 hover:text-canvas focus-visible:outline-gold py-1 text-[clamp(1.25rem,2vw,1.5rem)] font-medium tracking-[-0.01em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-[var(--ease-brand)] group-hover:bg-[length:100%_1px] motion-reduce:transition-none">
                      {siteConfig.email}
                    </span>
                  </a>
                </span>
              </Rise>
            </div>

            {/* Link stacks   navigation and accounts */}
            <div className="grid grid-cols-2 gap-10 sm:gap-16">
              <Rise delay={0.16}>
                <nav aria-label={t.footer.navLabel}>
                  <p className="eyebrow text-canvas/35 mb-4">{t.footer.navLabel}</p>
                  <ul className="flex flex-col gap-1.5">
                    {navRoutes.map((route) => (
                      <li key={route.href}>
                        <Link
                          href={route.href}
                          className="hover:text-gold text-[1.0625rem] transition-colors duration-300 sm:text-xl"
                        >
                          {t.nav[route.key]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </Rise>

              <Rise delay={0.22}>
                <div>
                  <p className="eyebrow text-canvas/35 mb-4">
                    {t.footer.socialLabel}
                  </p>
                  {/* The marks alone: two words of plain text next to a
                      navigation stack read as more navigation. */}
                  <ul className="flex flex-wrap items-center gap-2.5">
                    {socialAccounts.map((account) => (
                      <li key={account.label}>
                        <a
                          href={account.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={account.label}
                          title={account.label}
                          className="border-canvas/20 text-canvas/70 hover:border-gold/60 hover:text-gold flex size-11 items-center justify-center rounded-full border transition-colors duration-300"
                        >
                          <account.Icon className="size-[1.15rem]" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </Rise>
            </div>
          </div>

          <Rise delay={0.28} className="mt-[clamp(1.25rem,3.5svh,2.5rem)] hidden lg:block">
            <span className="text-canvas/45 text-[0.9375rem]">{siteConfig.address}</span>
          </Rise>
        </div>

        <div className="[container-type:size] relative z-2 mt-[clamp(1rem,2.5svh,2rem)] flex min-h-0 flex-1 items-end justify-center px-3 pb-2 sm:px-5 lg:px-8">
          <Rise delay={0.34} className="w-full">
            {/* The real wordmark (traced as smooth curves from the 1920px master), not the
                word typed in a font: as wide as the frame allows, never taller
                than the space left above the bottom bar. */}
            <span
              role="img"
              aria-label={siteConfig.name}
              className="mx-auto block bg-white"
              style={{
                width: "min(100%, calc(100cqh * 3528 / 1164))",
                aspectRatio: "3528 / 1164",
                WebkitMaskImage: "url(/brand/eiden-wordmark-tight.svg)",
                maskImage: "url(/brand/eiden-wordmark-tight.svg)",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskPosition: "center bottom",
                maskPosition: "center bottom",
              }}
            />
          </Rise>
        </div>

        {/* ── Bottom bar ────────────────────────────────────────────── */}
        <div className="container-eiden relative z-2 shrink-0">
          <div className="border-canvas/10 text-canvas/45 flex flex-col gap-4 border-t py-[clamp(1rem,2.5svh,1.5rem)] text-[0.875rem] md:flex-row md:items-center md:justify-between">
            <p>
              © {year} {siteConfig.name}. {t.footer.rights}.
            </p>
            <nav
              aria-label={locale === "fr" ? "Mentions légales" : "Legal"}
              className="flex flex-wrap items-center gap-x-5 gap-y-1"
            >
              <Link
                href="/terms"
                className="hover:text-canvas transition-colors duration-300"
              >
                {locale === "fr" ? "CGU" : "Terms"}
              </Link>
              <Link
                href="/privacy"
                className="hover:text-canvas transition-colors duration-300"
              >
                {locale === "fr" ? "Confidentialité" : "Privacy"}
              </Link>
              <Link
                href="/security"
                className="hover:text-canvas transition-colors duration-300"
              >
                {locale === "fr" ? "Sécurité" : "Security"}
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("eiden-consent-manage"))}
                className="hover:text-canvas transition-colors duration-300"
              >
                {locale === "fr" ? "Préférences cookies" : "Cookie preferences"}
              </button>
            </nav>
            {/* The floating badge stands down once the panel is up, so the way
                back to the top and the language switch live here instead. */}
            <div className="flex w-fit items-center gap-3">
              <button
                type="button"
                onClick={scrollToTop}
                className="group hover:text-canvas inline-flex items-center gap-1.5 transition-colors duration-300"
              >
                {t.common.backToTop}
                <ArrowUp
                  className="size-3.5 transition-transform duration-300 ease-[var(--ease-brand)] group-hover:-translate-y-0.5"
                  strokeWidth={1.8}
                  aria-hidden
                />
              </button>
              <span aria-hidden className="text-canvas/20">/</span>
              <button
                type="button"
                onClick={toggleLocale}
                aria-label={t.common.langSwitch}
                lang={locale === "fr" ? "en" : "fr"}
                className="hover:text-canvas transition-colors duration-300"
              >
                {locale === "fr" ? "English" : "Français"}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
