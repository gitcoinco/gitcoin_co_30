import type { Metadata } from "next";
import Link from "next/link";
import { pageSeo } from "@/lib/page-seo";
import { waysToJoin } from "@/lib/membership";
import JoinPanel from "./JoinPanel";
import ZineCover from "./ZineCover";

export const metadata: Metadata = pageSeo.join;

const benefits = [
  {
    title: "The yearly zine",
    copy: "Issue 1 is the love.fund zine, about putting money behind the things people love.",
  },
  {
    title: "Briefings",
    copy: "Regular reads on where technology and money are headed, while there's still a choice to make about it.",
  },
  {
    title: "Relationships",
    copy: "Other people in a position to move capital. Some things worth funding only get off the ground with a few aligned backers.",
  },
  {
    title: "Shared language",
    copy: "A common question to ask before funding anything: will it build up the communities and ecosystems it depends on?",
  },
];

const questions = [
  {
    q: "Do I need GTC to join?",
    a: "No. $100 a year gets you the same membership as staking 10,000 GTC.",
  },
  {
    q: "When do I pay?",
    a: waysToJoin.pay.url
      ? "At checkout, then once a year."
      : "When checkout opens. Leave your email and we'll send you the link. Saving a spot costs nothing.",
  },
  {
    q: "How does staking work?",
    a: waysToJoin.stake.url
      ? "You stake 10,000 GTC on the staking page, which sets out the terms, including how to withdraw. Read them before you move any tokens. Staking here buys a membership, and it isn't an investment."
      : "Staking isn't open yet. We'll publish the terms, including how to withdraw, before it is. Until then, don't send GTC to anyone offering you a membership. Staking here buys a membership, and it isn't an investment.",
  },
  {
    q: "When does the zine arrive?",
    a: "It's in production now. We'll email members when it's ready.",
  },
];

export default function JoinPage() {
  return (
    <div className="bg-gray-900 text-gray-25">
      <section className="mx-auto grid w-full max-w-[1166px] items-center gap-12 px-4 pt-8 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-20 lg:pt-12 lg:pb-24">
        <div className="max-w-xl min-w-0">
          <h1 className="text-4xl font-heading leading-[1.08] [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">
            <span className="block">Join Gitcoin.</span>
            <span className="block">Fund what matters.</span>
          </h1>
          <p className="mt-5 font-serif text-lg leading-relaxed text-gray-100">
            Get briefings on where technology and money are headed, meet the
            people steering it, and receive a new zine every year. The first is
            from love.fund.
          </p>
          <JoinPanel />
        </div>

        <figure className="mx-auto w-full max-w-[280px] lg:max-w-none">
          <ZineCover className="h-auto w-full" />
          <figcaption className="mt-4 font-serif text-sm text-gray-300">
            The love.fund zine, in production now. Final cover to come.
          </figcaption>
        </figure>
      </section>

      <section className="border-y border-gray-800 bg-gray-950">
        <div className="mx-auto w-full max-w-[1166px] px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="font-heading">What members get</h2>
          <dl className="mt-8">
            {benefits.map(({ title, copy }) => (
              <div
                key={title}
                className="grid gap-2 border-t border-gray-700 py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8"
              >
                <dt className="text-xl font-heading font-semibold">{title}</dt>
                <dd className="max-w-[60ch] font-serif text-lg leading-relaxed text-gray-200">
                  {copy}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-[60ch] font-serif text-gray-200">
            Gitcoin has helped send more than $60 million to 3,715 projects.{" "}
            <Link
              href="/impact"
              className="whitespace-nowrap text-teal-500 underline underline-offset-4 hover:text-teal-100"
            >
              See the impact
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1166px] px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="font-heading">Questions</h2>
        <div className="mt-8 max-w-3xl">
          {questions.map(({ q, a }) => (
            <details key={q} className="group border-t border-gray-700">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-heading font-semibold hover:text-teal-100 [&::-webkit-details-marker]:hidden">
                {q}
                <span
                  aria-hidden="true"
                  className="font-mono text-teal-500 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-[60ch] pb-6 font-serif leading-relaxed text-gray-200">
                {a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
