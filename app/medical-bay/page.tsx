import type { Metadata } from "next";
import { getWorkExtra } from "@/lib/work-feed";
import { notFound } from "next/navigation";
import { MedicalBayV2View } from "@/components/views/medical-bay-v2-view";

const description =
  "Un centre médical qui existait sur le papier   une vision claire, et rien dessous. Nous avons construit l'activité, la marque et le système ensemble.";

export const metadata: Metadata = {
  title: "Medical Bay",
  description,
  openGraph: {
    title: "Medical Bay | EIDEN GROUP",
    description,
    images: [{ url: "/work/medical-bay/medical-bay-lobby.png" }],
  },
};

export default async function MedicalBayPage() {
  // Hidden from the frontend without deleting anything: the view below stays
  // on disk. Restore the page by removing this line.
  notFound();
  const extra = await getWorkExtra("medical-bay", "Medical Bay");
  return <MedicalBayV2View extra={extra} />;
}
