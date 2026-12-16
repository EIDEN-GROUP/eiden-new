import type { Metadata } from "next";
import { getWorkExtra } from "@/lib/work-feed";
import { EducazenKidsV2View } from "@/components/views/educazen-kids-v2-view";

const description =
  "Un centre qui change la vie d'enfants tous les jours, avec une présence digitale qui n'en montrait rien. Nous avons rafraîchi la marque et mis les inscriptions sur rails.";

export const metadata: Metadata = {
  title: "EducazenKids",
  description,
  alternates: { canonical: "/educazen-kids" },
  openGraph: {
    title: "EducazenKids | EIDEN GROUP",
    description,
    images: [
      {
        url: "/work/educazen-kids/educazen-hero.png",
        alt: "EducazenKids — plateforme et identité par EIDEN GROUP",
      },
    ],
  },
};

export default async function EducazenKidsPage() {
  const extra = await getWorkExtra("educazen-kids", "EducazenKids");
  return <EducazenKidsV2View extra={extra} />;
}
