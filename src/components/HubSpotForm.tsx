"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

interface HubSpotFormProps {
  portalId: string;
  formId: string;
  formInstanceId?: string;
  /** Replaces the form's own submit button label */
  submitText?: string;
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
  onSubmitted,
  className = "",
}: HubSpotFormProps) {
  const containerId = `hs-form-${formId.slice(0, 8)}`;
  const created = useRef(false);
  const onSubmittedRef = useRef(onSubmitted);

  useEffect(() => {
    onSubmittedRef.current = onSubmitted;
  }, [onSubmitted]);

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
      target: `#${containerId}`,
    });
  }

  return (
    <>
      <Script
        src="//js.hsforms.net/forms/embed/v2.js"
        strategy="afterInteractive"
        onReady={createForm}
      />
      <div id={containerId} className={className} />
    </>
  );
}
