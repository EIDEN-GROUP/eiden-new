"use client";

import { useTurnstile } from "@/components/ui/turnstile";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, CalendarClock, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SelectField } from "@/components/ui/select";
import { useLanguage } from "@/components/providers/language-provider";
import { trackEvent } from "@/lib/analytics";
import { siteConfig } from "@/lib/data/site";
import { cn } from "@/lib/utils";

type Errors = Partial<
  Record<"name" | "email" | "company" | "phone" | "detail", string>
>;

const fieldClass =
  "w-full border-b border-ink/25 bg-transparent px-0 py-3 text-[0.9375rem] text-ink caret-teal " +
  "placeholder:text-ink/30 transition-colors duration-300 " +
  "hover:border-ink/45 focus:border-teal focus:outline-none focus-visible:outline-none";

export function ContactView() {
  const { t, locale } = useLanguage();
  const page = t.pages.contact;
  const form = t.contact.form;
  const book = t.contact.book;
  const map = t.contact.map;

  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [subjectIndex, setSubjectIndex] = useState(0);
  const [formLoadedAt] = useState(() => Date.now());
  const jsChallenge = String(formLoadedAt);
  const { attach: attachTurnstile, getToken: getTurnstileToken, reset: resetTurnstile } = useTurnstile({ action: "contact" });
  const [csrfToken] = useState(() =>
    typeof window !== "undefined"
      ? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
      : "",
  );


  const needsDetail = subjectIndex === form.subjects.length - 1;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const currentForm = event.currentTarget;
    const data = new FormData(currentForm);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const subject = form.subjects[subjectIndex] ?? "";
    const detail = String(data.get("subjectDetail") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const nextErrors: Errors = {};
    if (!name) nextErrors.name = form.required;
    else if (!/^[a-zA-ZÀ-ÿ\s'-]{2,120}$/.test(name))
      nextErrors.name = form.invalidName;
    if (!email) nextErrors.email = form.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      nextErrors.email = form.invalidEmail;
    if (!company) nextErrors.company = form.required;
    if (!phone) nextErrors.phone = form.required;
    else if (!/^[\d\s()+-]{7,20}$/.test(phone))
      nextErrors.phone = form.invalidPhone;
    if (needsDetail && !detail) nextErrors.detail = form.required;


    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSending(true);
    setFailed(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          company,
          email,
          phone,
          subject,
          subjectDetail: detail,
          message,
          locale,
          formLoadedAt,
          jsChallenge,
          csrfToken,
          turnstileToken: await getTurnstileToken(),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        errors?: { email?: string };
      } | null;
      // Server-side check: the address's domain cannot receive mail.
      if (json?.errors?.email) {
        setErrors((current) => ({ ...current, email: form.invalidEmail }));
        return;
      }
      if (!res.ok || !json?.ok) throw new Error("send_failed");
      currentForm.reset();
      setSubjectIndex(0);
      setSent(true);
      trackEvent("generate_lead", { method: "contact_form", subject });
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
      resetTurnstile();
    }
  };

  const details = [
    {
      icon: Mail,
      label: t.contact.infoLabels.email,
      value: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
    },
    {
      icon: Phone,
      label: `${t.contact.infoLabels.phone} | ${t.footer.phoneMaLabel}`,
      value: siteConfig.phoneMa,
      href: `tel:${siteConfig.phoneMa.replace(/\s/g, "")}`,
    },
    {
      icon: MapPin,
      label: t.contact.infoLabels.address,
      value: siteConfig.address,
    },
  ];

  const bookingHref = `https://wa.me/${siteConfig.phoneMa.replace(/\D/g, "")}?text=${encodeURIComponent(
    book.whatsapp,
  )}`;

  const place = encodeURIComponent(siteConfig.address);
  const mapEmbed = `https://www.google.com/maps?q=${place}&hl=${locale}&z=15&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${place}`;

  return (
    <div data-nav-tone="light" className="bg-canvas text-ink">
      <section className="grain relative isolate lg:px-24">
        {/* Grid only. The blurred orbs the other light panels carry read as a
            stain behind a form this pale, so the colour is left to the things
            you can actually press. */}
        <div
          aria-hidden
          className="zellige text-forest pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(85%_70%_at_25%_0%,black,transparent)] opacity-70"
        />

        <div className="container-eiden pt-32 pb-14 sm:pt-40 sm:pb-20">
          <Reveal direction="none" duration={0.5}>
            <p className="eyebrow text-teal flex items-center gap-3">
              <span aria-hidden className="bg-gold h-px w-8" />
              {page.eyebrow}
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className="text-ink mt-7 max-w-4xl text-[clamp(2.25rem,min(6vw,10.5vh),4.5rem)]">
              {page.title}
            </h1>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="text-ink/60 mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
              {page.lead}
            </p>
          </Reveal>
        </div>

        <div className="container-eiden pb-20 sm:pb-28">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.85fr)] lg:items-start lg:gap-16">
            <Reveal className="glass-light border-ink/10 bg-canvas rounded-[1.75rem] border p-7 sm:p-9 lg:p-10">
              <h2 className="eyebrow text-teal flex items-center gap-3">
                <span aria-hidden className="bg-teal/40 h-px w-6" />
                {form.title}
              </h2>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-8 flex flex-col gap-7"
              >
                <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
                  <Field id="name" label={form.name} error={errors.name} required>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      className={cn(fieldClass, errors.name && "border-red-400")}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "name-error" : undefined}
                    />
                  </Field>

                  <Field
                    id="company"
                    label={form.company}
                    error={errors.company}
                    required
                  >
                    <input
                      id="company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      className={cn(
                        fieldClass,
                        errors.company && "border-red-400",
                      )}
                      aria-invalid={Boolean(errors.company)}
                      aria-describedby={
                        errors.company ? "company-error" : undefined
                      }
                    />
                  </Field>

                  <Field
                    id="email"
                    label={form.email}
                    error={errors.email}
                    required
                  >
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={cn(fieldClass, errors.email && "border-red-400")}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "email-error" : undefined}
                    />
                  </Field>

                  <Field
                    id="phone"
                    label={form.phone}
                    error={errors.phone}
                    required
                  >
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      className={cn(fieldClass, errors.phone && "border-red-400")}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "phone-error" : undefined}
                    />
                  </Field>
                </div>

                <Field id="subject" label={form.subject}>
                  <SelectField
                    id="subject"
                    labelledBy="subject-label"
                    options={form.subjects}
                    value={subjectIndex}
                    onChange={setSubjectIndex}
                  />
                </Field>

                {needsDetail ? (
                  <div className="animate-[eiden-fade-in_0.45s_var(--ease-brand)] motion-reduce:animate-none">
                    <Field
                      id="subjectDetail"
                      label={form.otherLabel}
                      error={errors.detail}
                      required
                    >
                      <input
                        id="subjectDetail"
                        name="subjectDetail"
                        type="text"
                        autoFocus
                        placeholder={form.otherPlaceholder}
                        className={cn(
                          fieldClass,
                          errors.detail && "border-red-400",
                        )}
                        aria-invalid={Boolean(errors.detail)}
                        aria-describedby={
                          errors.detail ? "subjectDetail-error" : undefined
                        }
                      />
                    </Field>
                  </div>
                ) : null}

                <Field id="message" label={`${form.message} (${form.optional})`}>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    placeholder={form.messagePlaceholder}
                    className={cn(fieldClass, "resize-y")}
                  />
                </Field>

                {/* Honeypot: off-screen, not display:none — harder for bots to detect. */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute left-[-9999px] top-0 w-px h-px overflow-hidden"
                />

                {/* Time-trap + JS challenge: proves the form was open long enough
                    and that the client executed JavaScript. */}
                <input type="hidden" name="formLoadedAt" value={formLoadedAt} />
                <input type="hidden" name="jsChallenge" value={jsChallenge} />
                <input type="hidden" name="csrfToken" value={csrfToken} />
                <div ref={attachTurnstile} />



                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    dot
                    disabled={sending}
                  >
                    {sending ? form.sending : form.submit}
                  </Button>
                  <p aria-live="polite" className="text-[0.9375rem]">
                    {sent ? (
                      <span className="text-teal">{form.success}</span>
                    ) : failed ? (
                      <span className="text-red-500">{form.error}</span>
                    ) : null}
                  </p>
                </div>
              </form>
            </Reveal>

            <Reveal delay={0.08} direction="left">
              <a
                href={bookingHref}
                target="_blank"
                rel="noreferrer noopener"
                className={cn(
                  "group glass-dark border-forest/25 focus-visible:outline-gold flex flex-col items-center",
                  "grain bg-forest text-canvas rounded-[1.75rem] border px-8 py-12 text-center",
                  "hover:bg-teal transition-colors duration-500 ease-[var(--ease-brand)]",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-10 sm:py-14",
                )}
              >
                <span className="relative flex size-40 items-center justify-center sm:size-44">
                  <Seal text={book.stamp} />
                  <CalendarClock
                    aria-hidden
                    strokeWidth={1.4}
                    className="text-gold group-hover:text-canvas size-9 transition-[color,transform] duration-500 ease-[var(--ease-brand)] group-hover:scale-110 motion-reduce:transition-none"
                  />
                </span>

                <span className="font-display text-canvas mt-9 text-[clamp(1.25rem,2.4vw,1.65rem)] leading-tight font-extrabold tracking-[-0.02em] uppercase">
                  {book.title}
                </span>

                <span className="text-canvas/60 group-hover:text-canvas/80 mt-4 max-w-xs text-[0.9375rem] leading-relaxed transition-colors duration-500 ease-[var(--ease-brand)]">
                  {book.text}
                </span>
              </a>

              {/* Stacked rather than paired: the column is narrow and the
                  address and the e-mail both break badly at half of it. */}
              <ul className="border-ink/10 bg-canvas divide-ink/10 mt-8 divide-y rounded-[1.5rem] border px-6">
                {details.map((detail) => (
                  <li key={detail.label} className="flex items-start gap-4 py-5">
                    <span
                      aria-hidden
                      className="bg-teal/10 text-teal flex size-9 shrink-0 items-center justify-center rounded-full"
                    >
                      <detail.icon className="size-4" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0">
                      <p className="eyebrow text-ink/40">{detail.label}</p>
                      {detail.href ? (
                        <a
                          href={detail.href}
                          className="text-ink hover:text-teal mt-2 block text-[0.9375rem] break-words transition-colors duration-300"
                        >
                          {detail.value}
                        </a>
                      ) : (
                        <p className="text-ink/75 mt-2 text-[0.9375rem] leading-relaxed">
                          {detail.value}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="contact-map-label">
        <div className="container-eiden flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-6">
          <p
            id="contact-map-label"
            className="eyebrow text-teal flex items-center gap-3"
          >
            <span aria-hidden className="bg-gold h-px w-8" />
            {map.label}
          </p>
          <a
            href={mapLink}
            target="_blank"
            rel="noreferrer noopener"
            className="font-label text-ink/70 hover:text-teal inline-flex items-center gap-2 text-[0.8rem] font-bold tracking-[0.16em] uppercase transition-colors duration-300"
          >
            {map.action}
            <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
          </a>
        </div>

        <div className="border-ink/10 relative h-[68svh] max-h-[46rem] min-h-[22rem] w-full border-y sm:h-[76svh]">
          <iframe
            title={map.frameTitle}
            src={mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="map-muted absolute inset-0 size-full border-0"
          />
        </div>
      </section>
    </div>
  );
}

function Seal({ text }: { text: string }) {
  const id = useId();
  const label = `${text} • ${text} • `;

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      className="absolute inset-0 size-full animate-spin [animation-duration:26s] motion-reduce:animate-none"
    >
      <defs>
        <path id={id} fill="none" d="M 100 26 a 74 74 0 1 1 -0.01 0" />
      </defs>
      <text
        className="font-label fill-gold/85 group-hover:fill-canvas/85 transition-[fill] duration-500 ease-[var(--ease-brand)]"
        fontSize="12"
        fontWeight="700"
      >
        <textPath href={`#${id}`} textLength="465" lengthAdjust="spacing">
          {label.toUpperCase()}
        </textPath>
      </text>
    </svg>
  );
}

function Field({
  id,
  label,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        id={`${id}-label`}
        htmlFor={id}
        className="font-label text-ink/45 text-[0.8rem] font-bold tracking-[0.16em] uppercase"
      >
        {label}
        {required ? (
          <span aria-hidden className="text-teal ml-1">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[0.82rem] text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
