import type { Metadata } from "next";
import { getWorkExtra } from "@/lib/work-feed";
import { ChilloutLoungeV2View } from "@/components/views/chillout-lounge-v2-view";

const description =
  "Musique live, cocktails et couchers de soleil face à l'Atlantique   avec un seul travail à faire en ligne : remplir ce soir.";

export const metadata: Metadata = {
  title: "CHILLOUT Lounge",
  description,
  alternates: { canonical: "/chillout-lounge" },
  openGraph: {
    title: "CHILLOUT Lounge | EIDEN GROUP",
    description,
    images: [
      {
        url: "/work/chillout-lounge/chilout hero.png",
        alt: "CHILLOUT Lounge — site web par EIDEN GROUP",
      },
    ],
  },
};

export default async function ChilloutLoungePage() {
  const extra = await getWorkExtra("chillout-lounge", "Chillout Lounge");
  return <ChilloutLoungeV2View extra={extra} />;
}
