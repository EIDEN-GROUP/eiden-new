/* Content-level spam gate for the public forms.
   Turnstile is the first line of defence, but it is skipped when its secret
   is not configured. This gate always runs: it scores the submitted text and
   the caller drops anything that clears the threshold without sending mail.
   A score is returned instead of a plain boolean so the audit log can say
   why a message was dropped. */

export type SpamInput = {
  name: string;
  company?: string;
  email: string;
  subject: string;
  subjectDetail?: string;
  message?: string;
  source?: string;
};

export type SpamVerdict = {
  spam: boolean;
  score: number;
  reasons: string[];
};

/* Addresses that exist to receive one thing and vanish. A B2B lead from one
   of these is either a bot or someone who will never read the reply. */
const DISPOSABLE = new Set([
  "10minutemail.com",
  "10minutemail.net",
  "20minutemail.com",
  "33mail.com",
  "anonbox.net",
  "burnermail.io",
  "dispostable.com",
  "emailondeck.com",
  "fakeinbox.com",
  "getairmail.com",
  "getnada.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "harakirimail.com",
  "inboxbear.com",
  "jetable.org",
  "mailcatch.com",
  "maildrop.cc",
  "mailinator.com",
  "mailinator.net",
  "mailnesia.com",
  "mintemail.com",
  "mohmal.com",
  "mytemp.email",
  "sharklasers.com",
  "spam4.me",
  "spambog.com",
  "temp-mail.org",
  "tempail.com",
  "tempmail.com",
  "tempmail.net",
  "tempmailo.com",
  "throwawaymail.com",
  "trashmail.com",
  "trashmail.de",
  "trashmail.net",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
]);

/* Phrases that do not appear in a genuine project enquiry. Keep them narrow:
   EIDEN sells SEO and web work, so "seo" or "website" alone must never score. */
const SPAM_PHRASES = [
  "buy backlinks",
  "buy links",
  "guest post",
  "guest blogging",
  "link building",
  "link insertion",
  "rank on google",
  "rank #1",
  "first page of google",
  "seo services",
  "seo packages",
  "cheap seo",
  "buy now",
  "limited time offer",
  "act now",
  "work from home",
  "make money online",
  "weight loss",
  "crypto investment",
  "bitcoin investment",
  "forex signals",
  "casino",
  "betting",
  "viagra",
  "cialis",
  "replica watch",
  "replica watches",
  "escort",
  "porn",
  "xxx",
  "adult dating",
  "personal loan",
  "loan offer",
  "acheter des backlinks",
  "référencement garanti",
  "prêt personnel",
  "crédit rapide",
  "voyance",
  "rencontre adulte",
  "gagner de l'argent",
  "offre limitée",
];

const SHORTENERS = [
  "bit.ly",
  "cutt.ly",
  "goo.gl",
  "is.gd",
  "ow.ly",
  "rebrand.ly",
  "shorturl.at",
  "t.co",
  "tiny.cc",
  "tinyurl.com",
];

const URL_RE = /(?:https?:\/\/|www\.)[^\s]+/gi;
const MARKUP_RE = /<\s*(a|img|script|iframe)\b|\[url=|\[\/url\]/i;
const URL_IN_TEXT_RE = /https?:\/\/|www\./i;
/* Cyrillic and CJK in a French/English form are a strong spam tell. Arabic is
   deliberately not penalised: EIDEN is in Agadir and Darija can be typed in
   Arabic script. */
const FAR_SCRIPT_RE = /[\u0400-\u04FF\u3040-\u30FF\u4E00-\u9FFF]/g;
const REPEATED_RE = /(.)\1{7,}/;

export function isDisposableEmail(email: string): boolean {
  const domain = email.split("@").pop()?.toLowerCase().replace(/\.$/, "") ?? "";
  if (!domain) return false;
  if (DISPOSABLE.has(domain)) return true;
  /* Catch sub-domains such as inbox.mailinator.com. */
  return [...DISPOSABLE].some((entry) => domain.endsWith(`.${entry}`));
}

export function looksLikeSpam(input: SpamInput): SpamVerdict {
  const reasons: string[] = [];
  let score = 0;
  const add = (points: number, reason: string) => {
    score += points;
    reasons.push(reason);
  };

  const message = (input.message ?? "").trim();
  const subject = `${input.subject} ${input.subjectDetail ?? ""}`.trim();
  const haystack = `${input.name}\n${input.company ?? ""}\n${subject}\n${message}`.toLowerCase();
  const links = haystack.match(URL_RE) ?? [];
  const linkCount = links.length;

  if (isDisposableEmail(input.email)) add(10, "disposable_email");

  if (linkCount >= 1) add(1, "has_link");
  if (linkCount >= 3) add(3, "many_links");
  if (linkCount >= 5) add(4, "link_flood");

  if (links.some((link) => SHORTENERS.some((s) => link.toLowerCase().includes(s)))) {
    add(4, "shortener");
  }

  if (URL_IN_TEXT_RE.test(input.subject)) add(4, "url_in_subject");

  /* A message that is little more than a URL is link spam. */
  if (linkCount > 0) {
    const words = message.replace(URL_RE, "").trim();
    if (words.length < 20) add(3, "link_only_message");
  }

  const hits = SPAM_PHRASES.filter((phrase) => haystack.includes(phrase));
  if (hits.length > 0) add(Math.min(hits.length * 2, 8), `phrases:${hits.join("|")}`);

  if (MARKUP_RE.test(haystack)) add(5, "html_markup");

  const farScript = message.match(FAR_SCRIPT_RE)?.length ?? 0;
  if (farScript >= 8) add(2, "far_script");

  if (REPEATED_RE.test(message) || REPEATED_RE.test(input.name)) add(2, "repetition");

  if (URL_IN_TEXT_RE.test(input.name) || /\d{4,}/.test(input.name)) {
    add(3, "url_or_digits_in_name");
  }
  if (input.company && URL_IN_TEXT_RE.test(input.company)) add(2, "url_in_company");

  if (
    input.company &&
    input.company.trim().toLowerCase() === input.name.trim().toLowerCase()
  ) {
    add(1, "name_equals_company");
  }

  const words = message.split(/\s+/).filter((word) => word.length > 3);
  const shouty = words.filter((word) => word === word.toUpperCase() && /[A-Z]/.test(word));
  if (words.length >= 5 && shouty.length / words.length > 0.5) add(1, "shouting");

  return {
    spam: score >= 5 || isDisposableEmail(input.email),
    score,
    reasons,
  };
}