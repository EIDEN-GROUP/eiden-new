import type { Metadata } from "next";
import { getWorkExtra } from "@/lib/work-feed";
import { BopassageV2View } from "@/components/views/bopassage-v2-view";

const description =
  "Un café-restaurant de Founty qui avait tout, sauf de quoi se faire trouver. Nous avons construit la marque, le site et le rythme qui portent le lieu au-delà de sa porte.";

export const metadata: Metadata = {
  title: "Bôpassage",
  description,
  alternates: { canonical: "/bopassage" },
  openGraph: {
    title: "Bôpassage | EIDEN GROUP",
    description,
    images: [
      {
        url: "/work/bopassage/bopassage-hero.png",
        alt: "Bôpassage — marque et site web par EIDEN GROUP",
      },
    ],
  },
};

export default async function BopassagePage() {
  const extra = await getWorkExtra("bopassage", "Bô Passage");
  return <BopassageV2View extra={extra} />;
}
