"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";

type GoogleIdentity = {
  initialize(options: { client_id: string; callback: (response: { credential?: string }) => void; ux_mode: "popup" }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
};
declare global {
  interface Window { google?: { accounts?: { id?: GoogleIdentity } } }
}

type Props = { clientId: string; onCredential: (credential: string) => void; onUnavailable: () => void };

/** Google's own button. It gives this page a short-lived signed token and needs only the public client ID. */
export function GoogleSignInButton({ clientId, onCredential, onUnavailable }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const handler = useRef(onCredential);
  useEffect(() => { handler.current = onCredential; }, [onCredential]);

  const render = useCallback(() => {
    const google = window.google?.accounts?.id;
    if (!google || !holder.current) return;
    google.initialize({ client_id: clientId, ux_mode: "popup", callback: ({ credential }) => handler.current(credential ?? "") });
    holder.current.replaceChildren();
    google.renderButton(holder.current, { type: "standard", theme: "filled_black", size: "large", text: "continue_with", width: 320 });
  }, [clientId]);

  return <>
    <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={render} onError={onUnavailable} />
    <div ref={holder} className="min-h-11" />
  </>;
}
