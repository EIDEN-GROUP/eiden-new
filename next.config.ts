import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Do not advertise the framework version in every response.
  poweredByHeader: false,
  // Pin the workspace root: a stray lockfile in the user's home directory
  // otherwise makes Turbopack guess wrong.
  turbopack: {
    root: path.resolve(import.meta.dirname),
  },
  images: {
    // Every quality the pages actually ask for has to be listed: Next 16 will
    // not optimise at a step that is missing here, it answers 400, and the
    // picture simply never appears. 70 for thumbnails, 85 for general work,
    // 90 and 95 for the case-study plates and the client wall.
    qualities: [70, 85, 90, 95],
    // WebP only. AVIF is a fifth the size again but many times slower to
    // encode, and this site hands the optimiser multi-megabyte PNGs at 90 and
    // 95: an AVIF job that stalls on one of them is not retried, every later
    // request for the same picture queues behind it, and the tile stays empty
    // for good. WebP encodes the same picture in a fraction of a second.
    formats: ["image/webp"],
    // Approved work from EIDEN-DRIVE (lib/work-feed.ts): its public media
    // route only, nothing else on that host.
    remotePatterns: [
      { protocol: "https", hostname: "drive.eiden-group.com", pathname: "/api/site/media/**" },
    ],
  },
  headers() {
    return [
      {
        // Baseline hardening for every response. No script/style CSP yet:
        // the site relies on inline styles and third-party widgets, and a
        // wrong directive there takes the pages down.
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
          },
        ],
      },
      {
        /* /rental is the commercial rental page — let engines use the full
           page in snippets and large image previews. */
        source: "/rental",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
          },
          {
            key: "Link",
            value: [
              '<https://eiden-group.com/rental>; rel="canonical"',
              '<https://eiden-group.com/rental>; rel="alternate"; hreflang="fr"',
              '<https://eiden-group.com/rental>; rel="alternate"; hreflang="en"',
              '<https://eiden-group.com/rental>; rel="alternate"; hreflang="x-default"',
              '<https://eiden-group.com/sitemap.xml>; rel="sitemap"; type="application/xml"',
              '<https://eiden-group.com/llms.txt>; rel="alternate"; type="text/plain; charset=utf-8"',
              '<https://eiden-group.com/llms-en.txt>; rel="alternate"; hreflang="en"; type="text/plain; charset=utf-8"',
            ].join(", "),
          },
        ],
      },
    ];
  },
  redirects() {
    const cases = ["lunja-village", "bopassage", "dmc-morocco"];
    const promoted = [
      "educazen-kids",
      "medical-bay",
      "droguerie-souss",
      "anisal",
      "madaef",
      "chillout-lounge",
      "mabrouk",
    ];
    return [
      ...cases.flatMap((slug) => [
        { source: `/projects/${slug}`, destination: `/${slug}`, permanent: true },
        { source: `/${slug}-v2`, destination: `/${slug}`, permanent: true },
      ]),
      ...promoted.map((slug) => ({
        source: `/projects/${slug}`,
        destination: `/${slug}`,
        permanent: true,
      })),
      {
        source: "/projects/centre-accompagnement",
        destination: "/ca-challenge-academy",
        permanent: true,
      },
      { source: "/clients", destination: "/portfolio", permanent: true },
      { source: "/clients-v2", destination: "/portfolio", permanent: true },
      { source: "/clients-v3", destination: "/portfolio", permanent: true },
    ];
  },
};

export default nextConfig;
