import type { Metadata } from "next";
import { getWorkExtra } from "@/lib/work-feed";
import { CaChallengeAcademyV2View } from "@/components/views/ca-challenge-academy-v2-view";

const description =
  "Un centre où le travail commence bien avant la première séance et ne s'arrête pas à la dernière   et dont rien, jusque-là, ne le disait.";

export const metadata: Metadata = {
  title: "CA Challenge Academy",
  description,
  alternates: { canonical: "/ca-challenge-academy" },
  openGraph: {
    title: "CA Challenge Academy | EIDEN GROUP",
    description,
    images: [
      {
        url: "/media/eiden-hero-poster.jpg",
        alt: "CA Challenge Academy — accompagnement par EIDEN GROUP",
      },
    ],
  },
};

export default async function CaChallengeAcademyPage() {
  const extra = await getWorkExtra("ca-challenge-academy", "CA Challenge Academy");
  return <CaChallengeAcademyV2View extra={extra} />;
}
