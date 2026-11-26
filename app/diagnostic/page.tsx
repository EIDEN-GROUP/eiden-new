import type { Metadata } from "next";
import { DiagnosticView } from "@/components/views/diagnostic-view";
import { siteConfig } from "@/lib/data/site";

/* FR is the shipping language of the route (the toggle is client-side), so the
   static metadata is authored in French; the EN copy lives in lib/data/diagnostic.ts. */
const title = "Diagnostic EIDEN · 30 minutes pour clarifier votre projet";
const description =
  "Stratégie, marque, site, acquisition et contenu pilotés par une seule équipe. Réservez votre diagnostic de 30 minutes, offert et sans engagement.";

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Accueil", item: siteConfig.url },
    {
      "@type": "ListItem",
      position: 2,
      name: "Diagnostic",
      item: `${siteConfig.url}/diagnostic`,
    },
  ],
};

const offerJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Diagnostic EIDEN",
  serviceType: "Diagnostic digital et stratégique",
  description,
  provider: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
  areaServed: "MA",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "MAD",
    availability: "https://schema.org/InStock",
    url: `${siteConfig.url}/diagnostic`,
  },
};

export const metadata: Metadata = {
  title: "Diagnostic offert · 30 minutes",
  description,
  keywords: [
    "diagnostic digital gratuit Maroc",
    "audit marketing Agadir",
    "agence digitale Agadir",
    "stratégie de marque Maroc",
    "free digital diagnostic Morocco",
  ],
  alternates: {
    canonical: "/diagnostic",
    languages: { fr: "/diagnostic", en: "/diagnostic", "x-default": "/diagnostic" },
  },
  openGraph: {
    title,
    description:
      "Une seule équipe pour votre marque, votre site et votre acquisition. Diagnostic offert, sans engagement.",
    url: `${siteConfig.url}/diagnostic`,
    images: [
      {
        url: "/work/hero.png",
        width: 1200,
        height: 630,
        alt: "Diagnostic EIDEN — 30 minutes pour clarifier votre projet",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/work/hero.png"],
  },
};

export default function DiagnosticPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offerJsonLd) }}
      />
      <DiagnosticView />
    </>
  );
}
