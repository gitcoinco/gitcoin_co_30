/**
 * SEO titles and descriptions for all static pages.
 *
 * Edit the `title` and `description` fields here to update
 * what appears in Google search results AND social media previews (og/twitter).
 *
 * For individual content pages (mechanisms, apps, research, etc.) edit the
 * `shortDescription` field in the relevant markdown file under src/content/.
 */

import { Metadata } from "next";

const BASE_URL = "https://gitcoin.co";

export const siteTitle = "Gitcoin - Fund What Matters";
export const siteDescription =
  "The trusted directory and reference library for Ethereum public goods funding. Discover funding mechanisms, platforms, and learn what works.";

const ogImage = {
  url: `${BASE_URL}/opengraph-image.jpg`,
  width: 1920,
  height: 1080,
  alt: siteTitle,
};

function meta(
  title: string,
  description: string,
  path: string,
  image = ogImage,
): Metadata {
  const url = `${BASE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Gitcoin",
      title,
      description,
      url,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
      site: "@gitcoin",
      creator: "@gitcoin",
    },
  };
}

// Used for the homepage only — bypasses the "%s | Gitcoin" title template
function metaHome(title: string, description: string): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: BASE_URL },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Gitcoin",
      title,
      description,
      url: BASE_URL,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
      site: "@gitcoin",
      creator: "@gitcoin",
    },
  };
}

export const pageSeo = {
  home: metaHome(siteTitle, siteDescription),
  brand: meta(
    "Brand Assets",
    "Download Gitcoin logos and brand assets, and generate Gitcoin-aligned visuals.",
    "/brand",
  ),
  mechanisms: meta(
    "Funding Mechanisms",
    "Learn about quadratic funding, retroactive funding, conviction voting, and other funding mechanisms.",
    "/mechanisms",
  ),
  apps: meta(
    "Apps Directory",
    "Explore funding platforms, DAOs, grant programs, and primitives in the AI/Ethereum ecosystem.",
    "/apps",
  ),
  research: meta(
    "Research & Trends",
    "Analysis of capital flows, mechanism performance, and ecosystem shifts in AI/Ethereum funding.",
    "/research",
  ),
  campaigns: meta(
    "Campaigns",
    "Discover funding rounds across the Ethereum ecosystem.",
    "/campaigns",
  ),
  caseStudies: meta(
    "Case Studies",
    "Learn from real funding experiments. Explore what worked, what didn't, and the lessons learned.",
    "/case-studies",
  ),
  contribute: meta(
    "Contribution Guide",
    "Learn how to contribute high-quality content to the Gitcoin Funding Directory.",
    "/contribute",
  ),
  submit: meta(
    "Submit Content",
    "Submit apps, mechanisms, case studies, research, or campaigns to the Gitcoin Funding Directory. Only high-quality submissions are accepted.",
    "/submit",
  ),
  about: meta(
    "About",
    "Gitcoin has been building tools since 2017 that enable communities to build, fund and protect what matters to them.",
    "/about",
  ),
  impact: meta(
    "Impact",
    "Explore Gitcoin's impact across funding rounds, case studies, ecosystem growth, and matching partners.",
    "/impact",
  ),
  program: meta(
    "Grants Program",
    "Gitcoin Grants is a seasonal funding initiative supporting early-stage builders through crowdfunding combined with quadratic matching grants.",
    "/program",
  ),
  updates: meta(
    "Get Updates",
    "Subscribe to Gitcoin's newsletter for key updates and announcements.",
    "/updates",
  ),
  partner: meta(
    "Partner With Us",
    "Partner with Gitcoin to support public goods funding in the Ethereum ecosystem.",
    "/partner",
  ),
  join: meta(
    "Join Gitcoin",
    "Become a Gitcoin member for $100 a year or 10,000 GTC staked. Get briefings, relationships and a yearly zine, starting with the love.fund zine.",
    "/join",
    {
      url: `${BASE_URL}/join/opengraph-image`,
      width: 1200,
      height: 630,
      alt: "Join Gitcoin for $100 a year or 10,000 GTC staked",
    },
  ),
  privacyPolicy: meta(
    "Privacy Policy",
    "Gitcoin's privacy policy — how we collect, use, and protect your data.",
    "/privacy-policy",
  ),
  terms: meta(
    "Terms of Use",
    "Gitcoin's terms of use governing access to Gitcoin Allo, Gitcoin.co, Grants Stack, Passport, and the Public Goods Network.",
    "/terms",
  ),
};
