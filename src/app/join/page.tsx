import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageSeo } from "@/lib/page-seo";
import { waysToJoin } from "@/lib/membership";
import { Button } from "@/components/ui";
import JoinPanel from "./JoinPanel";

export const metadata: Metadata = pageSeo.join;

const benefits = [
  {
    title: "Briefings",
    copy: "Regular briefings on where techno-capital is flowing. They help you spot the forks in the road.",
  },
  {
    title: "Relationships",
    copy: "Other people in a position to move capital. Sometimes that means finding something worth funding that would struggle to get off the ground without a few aligned backers.",
  },
  {
    title: "A shared language",
    copy: "A common lens for deciding what to fund and what to help grow: does it build up the communities, institutions and ecosystems it depends on?",
  },
  {
    title: "The yearly zine",
    copy: "Issue 01 is Fund What Matters: Putting Technology and Wealth in Service of Love, from love.fund.",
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
    a: "Issue 01 launches in Q1 2027. We'll email members when it's ready.",
  },
];

export default function JoinPage() {
  return (
    <div className="bg-gray-900 text-gray-25">
      <section
        id="join"
        className="mx-auto grid w-full max-w-[1166px] scroll-mt-16 items-center gap-12 px-4 pt-8 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-20 lg:pt-10 lg:pb-24"
      >
        <div className="max-w-xl min-w-0">
          <h1 className="text-4xl font-heading leading-[1.08] text-balance [overflow-wrap:anywhere] sm:text-5xl">
            See where{" "}
            <span className="whitespace-nowrap">techno-capital</span> is headed.
            Help steer it.
          </h1>
          <p className="mt-5 font-serif text-lg leading-relaxed text-gray-100">
            Join Gitcoin for the intel and the relationships to guide technology
            and capital toward a more syntropic future: one that builds up the
            communities and ecosystems it depends on.
          </p>
          <JoinPanel />
        </div>

        <figure className="mx-auto w-full max-w-[280px] lg:max-w-none">
          <Image
            src="/assets/join/fund-what-matters-issue-01.png"
            alt="Zine cover: Fund What Matters, Putting Technology and Wealth in Service of Love, by Love.Fund"
            width={432}
            height={648}
            priority
            className="h-auto w-full"
          />
          <figcaption className="mt-4 font-serif text-gray-200">
            Issue 01 - launching Q1 2027
          </figcaption>
        </figure>
      </section>

      <section className="border-t border-gray-800">
        <div className="mx-auto w-full max-w-[1166px] px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="max-w-3xl font-heading text-balance">
            By the time a technology is everywhere, many of the choices have
            already been made.
          </h2>
          <div className="mt-6 max-w-[60ch] space-y-4 font-serif text-lg leading-relaxed text-gray-200">
            <p>
              Technology and capital compound together. The things we fund today
              shape what gets built, who gets to steer it, and what choices we
              have tomorrow.
            </p>
            <p>
              GTC stands for Guiding Techno-Capital. It&apos;s a club for people
              who want to see those choices earlier and act on them together.
            </p>
          </div>
        </div>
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

      <section className="border-t border-gray-800">
        <div className="mx-auto flex w-full max-w-[1166px] flex-col items-start gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:py-20">
          <h2 className="max-w-2xl font-heading text-balance">
            GTC is a compass. Use it to see the terrain, and find the people you
            want to navigate it with.
          </h2>
          <Button href="#join" size="lg" className="whitespace-nowrap">
            Join Gitcoin
          </Button>
        </div>
      </section>
    </div>
  );
}
