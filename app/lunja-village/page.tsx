import type { Metadata } from "next";
import { LunjaVillageV2View } from "@/components/views/lunja-village-v2-view";
import { getWorkExtra } from "@/lib/work-feed";

const description =
  "Un village côtier dont la marque disait encore « resort » alors que ceux qui arrivaient étaient surfeurs, nomades et collectifs créatifs. Nous l'avons reconstruite pour le client qui vient vraiment.";

export const metadata: Metadata = {
  title: "Lunja Village",
  description,
  alternates: { canonical: "/lunja-village" },
  openGraph: {
    title: "Lunja Village | EIDEN GROUP",
    description,
    images: [
      {
        url: "/work/lunja-village/hero section lunja.png",
        alt: "Lunja Village — marque et site web par EIDEN GROUP",
      },
    ],
  },
};

export default async function LunjaVillagePage() {
  const extra = await getWorkExtra("lunja-village", "Lunja Village");
  return <LunjaVillageV2View extra={extra} />;
}
