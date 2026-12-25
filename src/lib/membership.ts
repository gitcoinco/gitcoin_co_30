/**
 * Gitcoin membership: the offer behind /join.
 *
 * Until a URL is set, that way of joining collects an email through HubSpot.
 * Once it is set, the /join button goes straight there.
 */
export type WayToJoin = "pay" | "stake";

export const waysToJoin: Record<
  WayToJoin,
  { price: string; terms: string; cta: string; url?: string }
> = {
  pay: {
    price: "$100",
    terms: "a year",
    cta: "Join for $100 a year",
    url: process.env.NEXT_PUBLIC_JOIN_CHECKOUT_URL || undefined,
  },
  stake: {
    price: "10,000 GTC",
    terms: "staked",
    cta: "Join with 10,000 GTC",
    url: process.env.NEXT_PUBLIC_JOIN_STAKING_URL || undefined,
  },
};
