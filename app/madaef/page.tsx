import type { Metadata } from "next";
import { getWorkExtra } from "@/lib/work-feed";
import { MadaefV2View } from "@/components/views/madaef-v2-view";

const description =
  "Un portefeuille de destinations qui n'avaient en commun que leur propriétaire, et qui devaient désormais avoir en commun leur exigence.";

export const metadata: Metadata = {
  title: "MADAEF",
  description,
  alternates: { canonical: "/madaef" },
  openGraph: {
    title: "MADAEF | EIDEN GROUP",
    description,
    images: [
      {
        url: "/media/bg-3.jpeg",
        alt: "MADAEF — identité hôtelière par EIDEN GROUP",
      },
    ],
  },
};

export default async function MadaefPage() {
  const extra = await getWorkExtra("madaef", "Madaef");
  return <MadaefV2View extra={extra} />;
}
