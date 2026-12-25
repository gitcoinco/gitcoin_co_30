"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

interface HubSpotFormProps {
  portalId: string;
  formId: string;
  formInstanceId?: string;
  /** Replaces the form's own submit button label */
  submitText?: string;
  /** Fills the email field when the form is drawn */
  defaultEmail?: string;
  /** Called once HubSpot has accepted the submission */
  onSubmitted?: () => void;
  /** Optional extra CSS class on the container div */
  className?: string;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    hbspt?: { forms: { create: (opts: Record<string, unknown>) => void } };
  }
}

export default function HubSpotForm({
  portalId,
  formId,
  formInstanceId,
  submitText,
  defaultEmail,
  onSubmitted,
  className = "",
}: HubSpotFormProps) {
  const containerId = `hs-form-${formId.slice(0, 8)}`;
  const created = useRef(false);
  const [failed, setFailed] = useState(false);
  const onSubmittedRef = useRef(onSubmitted);

  useEffect(() => {
    onSubmittedRef.current = onSubmitted;
  }, [onSubmitted]);

  function fillEmail() {
    const input = document.querySelector<HTMLInputElement>(
      `#${containerId} input[type="email"]`,
    );
    if (!input || !defaultEmail) return;
    // The embed is its own React app, so go through the native setter for it
    // to notice the change.
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set?.call(input, defaultEmail);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function createForm() {
    if (created.current || !window.hbspt) return;
    created.current = true;
    window.hbspt.forms.create({
      region: "na1",
      portalId,
      formId,
      ...(formInstanceId ? { formInstanceId } : {}),
      ...(submitText ? { submitText } : {}),
      ...(onSubmitted ? { onFormSubmitted: () => onSubmittedRef.current?.() } : {}),
      ...(defaultEmail ? { onFormReady: fillEmail } : {}),
      target: `#${containerId}`,
    });
  }

  return (
    <>
      <Script
        src="//js.hsforms.net/forms/embed/v2.js"
        strategy="afterInteractive"
        onReady={createForm}
        onError={() => setFailed(true)}
      />
      <div id={containerId} className={className} />
      {failed && (
        <p role="alert" className="font-serif text-gray-100">
          The form didn&apos;t load. An ad blocker may be stopping it: allow
          hsforms.net and reload, or{" "}
          <a
            href="https://t.me/+TIzf8MYT7DY0YWVh"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-500 underline underline-offset-4 hover:text-teal-100"
          >
            message us on Telegram
          </a>
          .
        </p>
      )}
    </>
  );
}
