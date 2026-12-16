"use client";

import {
  CaseV2,
  Caption,
  Chapter,
  Hero,
  IdentityPlate,
  LinesRow,
  OutcomePanel,
  Pair,
  RealityFracture,
  SignalsPanel,
  useSay,
  type NextProject,
  type Say,
} from "@/components/case-v2/kit";
import { WorkChapter, withExtra, withWorkChapter } from "@/components/case-v2/parts";
import { WORK_PARTS } from "@/lib/data/work-parts";
import type { WorkExtra } from "@/lib/work-feed";

const CLIENT = "Anisal";
const YEAR = "2025";
const CATEGORY: Say = { fr: "Coopérative", en: "Cooperative" };
const LOCATION: Say = {
  fr: "Région de Souss-Massa, Maroc",
  en: "Souss-Massa, Morocco",
};

const HERO = {
  statement: {
    fr: "Un seul nom pour un travail collectif.",
    en: "One name for collective work.",
  },
  intro: {
    fr: "Une coopérative dont le savoir-faire n'a jamais été en question, et dont le nom ne portait pas encore ce que les mains savaient faire.",
    en: "A cooperative whose craft was never in question, and whose name did not yet carry what the hands already knew how to do.",
  },
  image: "/media/bg-2.jpeg",
  alt: {
    fr: "L'univers de marque de la coopérative Anisal",
    en: "The Anisal cooperative brand world",
  },
};

const STATEMENT: Say = {
  fr: "Le travail était déjà là. Le nom ne le portait pas.",
  en: "The work was already there. The name was not carrying it.",
};

const REALITY: Say[] = [
  {
    fr: "Un savoir-faire tenu par des femmes, transmis plutôt qu'appris.",
    en: "A craft held by women, handed down rather than taught.",
  },
  {
    fr: "Une production régulière, et une qualité constante.",
    en: "Steady production, and consistent quality.",
  },
  {
    fr: "Des acheteurs fidèles, rencontrés un par un.",
    en: "Loyal buyers, met one at a time.",
  },
];

const FRACTURE: Say[] = [
  {
    fr: "Un nom qui ne circulait pas plus loin que la poignée de main.",
    en: "A name travelling no further than the handshake.",
  },
  {
    fr: "Autant d'emballages que de points de vente.",
    en: "As many packagings as there were points of sale.",
  },
  {
    fr: "Rien à montrer à un acheteur qui n'était pas venu sur place.",
    en: "Nothing to show a buyer who had not come in person.",
  },
];

const DECISION: Say = {
  fr: "Faire du nom le contenant du travail, et non son étiquette.",
  en: "Make the name the vessel of the work, not its label.",
};

const CHAIN: Say[] = [
  { fr: "Positionnement", en: "Positioning" },
  { fr: "Identité", en: "Identity" },
  { fr: "Packaging", en: "Packaging" },
  { fr: "Présence digitale", en: "Digital presence" },
];

const CHAIN_TEXT: Say = {
  fr: "Le positionnement a commencé par une soustraction : arrêter de vendre une origine, et commencer à vendre une main. L'identité a été dessinée autour d'un motif géométrique unique, décliné plutôt que répété, pour qu'une gamme entière se reconnaisse sans que deux produits se ressemblent. Le packaging a suivi la même règle, ce qui a réglé la question des emballages multiples sans imposer une uniformité que la coopérative n'aurait pas tenue. La présence digitale, enfin, n'a pas été pensée comme une boutique mais comme une preuve : de quoi permettre à un acheteur lointain de vérifier ce qu'un acheteur sur place voyait de ses yeux.",
  en: "Positioning began with a subtraction: stop selling an origin, and start selling a hand. The identity was drawn around a single geometric motif, varied rather than repeated, so that a whole range could be recognised without any two products looking alike. Packaging followed the same rule, which settled the question of the multiple wrappings without imposing a uniformity the cooperative could not have held. Digital presence, last, was built as proof rather than as a shop: enough for a distant buyer to verify what a buyer on site could see with their own eyes.",
};

const POSITIONING = {
  title: {
    fr: "Vendre une main, pas une origine.",
    en: "Sell a hand, not an origin.",
  },
  text: {
    fr: "Une coopérative qui se présente par sa région se met en concurrence avec toutes celles de la même région. Anisal se présente par ce que ses adhérentes savent faire, ce qui ne se compare pas et ne se copie pas.",
    en: "A cooperative introducing itself by its region competes with every other cooperative in that region. Anisal introduces itself by what its members know how to do, which cannot be compared and cannot be copied.",
  },
};

const IDENTITY = {
  title: {
    fr: "Un motif, décliné plutôt que répété.",
    en: "One motif, varied rather than repeated.",
  },
  text: {
    fr: "Le motif se construit par superposition : les mêmes lignes, tournées, donnent une figure différente à chaque produit tout en restant la même famille. Une gamme peut ainsi grandir sans qu'il faille redessiner quoi que ce soit.",
    en: "The motif is built by overlay: the same lines, turned, give a different figure to each product while staying one family. A range can grow without anything having to be redrawn.",
  },
  signals: [
    { fr: "Les mêmes lignes, tournées.", en: "The same lines, turned." },
    {
      fr: "Une figure différente à chaque produit.",
      en: "A different figure for each product.",
    },
    { fr: "La même famille.", en: "One family." },
  ] as Say[],
};

const DIGITAL = {
  title: {
    fr: "De quoi vérifier à distance ce qui se voyait sur place.",
    en: "Enough to verify from afar what was visible on site.",
  },
  text: {
    fr: "Pas une boutique : une preuve. Ce que la coopérative produit, comment, et par qui   dans un ordre qu'un acheteur professionnel peut parcourir en deux minutes avant de décrocher son téléphone.",
    en: "Not a shop: a proof. What the cooperative makes, how, and by whom   in an order a trade buyer can read in two minutes before picking up the phone.",
  },
  lines: [
    { fr: "Ce que la coopérative produit.", en: "What the cooperative makes." },
    { fr: "Comment.", en: "How." },
    { fr: "Par qui.", en: "By whom." },
  ] as Say[],
};

const IMPACT = {
  title: {
    fr: "Un nom qui circule plus loin que la poignée de main.",
    en: "A name that travels further than the handshake.",
  },
  outcomes: [
    {
      fr: "Une gamme qui se reconnaît d'un produit à l'autre.",
      en: "A range recognisable from one product to the next.",
    },
    {
      fr: "Un emballage unique à la place d'autant de versions que de points de vente.",
      en: "A single packaging in place of one version per point of sale.",
    },
    {
      fr: "De quoi répondre à un acheteur qui n'est jamais venu.",
      en: "Something to answer a buyer who has never visited.",
    },
  ] as Say[],
};

const NEXT: NextProject[] = [
  {
    href: "/madaef",
    client: "MADAEF",
    category: { fr: "Hôtellerie", en: "Hospitality" },
    image: "/media/bg-3.jpeg",
  },
  {
    href: "/ca-challenge-academy",
    client: "CA Challenge Academy",
    category: { fr: "Éducation", en: "Education" },
    image: "/media/eiden-hero-poster.jpg",
  },
];

const CHAPTERS = [
  { id: "le-defi", label: { fr: "Le défi", en: "The challenge" } },
  { id: "architecture", label: { fr: "L'architecture", en: "The architecture" } },
  { id: "positionnement", label: { fr: "Positionnement", en: "Positioning" } },
  { id: "identite", label: { fr: "Identité", en: "Identity" } },
  {
    id: "presence-digitale",
    label: { fr: "Présence digitale", en: "Digital presence" },
  },
  { id: "impact", label: { fr: "L'impact", en: "The impact" } },
];

export function AnisalV2View({ extra }: { extra?: WorkExtra }) {
  const say = useSay();
  const parts = withExtra(WORK_PARTS["anisal"], extra);
  const chapters = withWorkChapter(CHAPTERS, parts);

  return (
    <CaseV2
      chapters={chapters}
      client={CLIENT}
      statement={HERO.statement}
      category={CATEGORY}
      location={LOCATION}
      year={YEAR}
      next={NEXT}
    >
      <Chapter id="le-defi">
        <Hero image={HERO.image} alt={say(HERO.alt)} />
        <Caption index={0} title={say(STATEMENT)} text={say(HERO.intro)} />
        <RealityFracture reality={REALITY} fracture={FRACTURE} />
      </Chapter>

      <Chapter id="architecture">
        <Caption index={1} title={say(DECISION)} text={say(CHAIN_TEXT)} />
        <LinesRow items={CHAIN.map(say)} />
      </Chapter>

      <Chapter id="positionnement">
        <Caption
          index={2}
          title={say(POSITIONING.title)}
          text={say(POSITIONING.text)}
        />
      </Chapter>

      <Chapter id="identite">
        <Caption
          index={3}
          label={say({ fr: "Identité · Packaging", en: "Identity · Packaging" })}
          title={say(IDENTITY.title)}
          text={say(IDENTITY.text)}
        />
        <Pair>
          <IdentityPlate
            ground="#FFFFFF"
            image="/clients/anisal.png"
            alt={say({ fr: "Logo Anisal", en: "Anisal logo" })}
            contain
          />
          <SignalsPanel items={IDENTITY.signals.map(say)} />
        </Pair>
      </Chapter>

      <Chapter id="presence-digitale">
        <Caption index={4} title={say(DIGITAL.title)} text={say(DIGITAL.text)} />
        <LinesRow items={DIGITAL.lines.map(say)} tone="forest" />
      </Chapter>

      <Chapter id="impact">
        <Caption index={5} title={say(IMPACT.title)} />
        <OutcomePanel image={HERO.image} alt={say(HERO.alt)} items={IMPACT.outcomes.map(say)} />
      </Chapter>

      <WorkChapter index={chapters.length - 1} client="Anisal" parts={parts} />
    </CaseV2>
  );
}
