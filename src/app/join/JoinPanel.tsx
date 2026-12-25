"use client";

import { useEffect, useRef, useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import HubSpotForm from "@/components/HubSpotForm";
import { Button } from "@/components/ui";
import { waysToJoin, type WayToJoin } from "@/lib/membership";
import styles from "./join.module.css";

const WAYS = Object.keys(waysToJoin) as WayToJoin[];

export default function JoinPanel() {
  const [way, setWay] = useState<WayToJoin>("pay");
  const [reserved, setReserved] = useState(false);
  const email = useRef("");
  const confirmation = useRef<HTMLDivElement>(null);
  const { cta, url } = waysToJoin[way];

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("way");
    if (asked === "stake") setWay(asked);
  }, []);

  useEffect(() => {
    if (reserved) confirmation.current?.focus();
  }, [reserved]);

  function choose(next: WayToJoin) {
    setWay(next);
    // HubSpot records the page URL with each signup, so this tells us which
    // way of joining the person picked.
    const params = new URLSearchParams(window.location.search);
    params.set("way", next);
    window.history.replaceState(null, "", `?${params}`);
  }

  if (reserved) {
    return (
      <div
        ref={confirmation}
        tabIndex={-1}
        role="status"
        className="outline-none mt-8 rounded-xl border border-teal-500 bg-gray-950 p-6"
      >
        <p className="text-xl font-heading font-semibold">Your spot is saved.</p>
        <p className="mt-2 font-serif text-gray-200">
          We&apos;ll email you when{" "}
          {way === "pay" ? "checkout" : "GTC staking"} opens.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <fieldset>
        <legend className="mb-3 font-serif text-gray-200">
          Two ways in, same membership
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {WAYS.map((key) => (
            <label
              key={key}
              className="cursor-pointer rounded-xl border border-gray-500 bg-gray-900/70 px-4 py-4 hover:border-gray-300 has-checked:border-teal-500 has-checked:bg-teal-950 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-500"
            >
              <input
                type="radio"
                name="way"
                value={key}
                checked={way === key}
                onChange={() => choose(key)}
                className="sr-only"
              />
              <span className="block whitespace-nowrap text-lg font-heading font-bold text-gray-25 sm:text-2xl">
                {waysToJoin[key].price}
              </span>
              <span className="block font-serif text-gray-200">
                {waysToJoin[key].terms}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {url && (
        <Button
          href={url}
          external
          className="mt-4 min-h-13 w-full whitespace-nowrap"
          onClick={() => sendGAEvent("event", "join_click", { way })}
        >
          {cta}
        </Button>
      )}

      {!url && (
        <div
          className={`mt-5 ${styles.form}`}
          onInput={({ target }) => {
            if (target instanceof HTMLInputElement && target.type === "email")
              email.current = target.value;
          }}
        >
          <HubSpotForm
            // HubSpot reads the page URL once, when it draws the form.
            key={way}
            portalId="21870089"
            formId="72986fd8-0b97-4b96-aeab-ada3bfa90be2"
            formInstanceId={`join-${way}`}
            submitText="Save my spot"
            defaultEmail={email.current}
            onSubmitted={() => {
              setReserved(true);
              sendGAEvent("event", "join_reserve", { way });
            }}
          />
          <p className="mt-3 font-serif text-sm leading-relaxed text-gray-300">
            {way === "pay" ? "Checkout" : "GTC staking"} isn&apos;t open yet.
            We&apos;ll email you the link when it is, along with Gitcoin
            updates. You pay nothing today.
          </p>
        </div>
      )}
    </div>
  );
}
