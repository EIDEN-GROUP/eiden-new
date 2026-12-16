import type { Metadata } from "next";
import { getWorkExtra } from "@/lib/work-feed";
import { DmcMoroccoV2View } from "@/components/views/dmc-morocco-v2-view";

const description =
  "Un opérateur hôtelier dont la réputation ne circulait que de bouche à oreille. Nous avons commencé à la page blanche : le nom, puis tout ce qui en découle.";

export const metadata: Metadata = {
  title: "DMC Hospitality Morocco",
  description,
  alternates: { canonical: "/dmc-morocco" },
  openGraph: {
    title: "DMC Hospitality Morocco | EIDEN GROUP",
    description,
    images: [
      {
        url: "/work/dmc-morocco/dmc-hero.png",
        alt: "DMC Hospitality Morocco — marque par EIDEN GROUP",
      },
    ],
  },
};

export default async function DmcMoroccoPage() {
  const extra = await getWorkExtra("dmc-morocco", "DMC Hospitality Morocco");
  return <DmcMoroccoV2View extra={extra} />;
}
