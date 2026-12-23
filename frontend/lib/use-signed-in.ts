"use client";

import { useSyncExternalStore } from "react";
import { currentSession, onSessionChange } from "@/lib/session";

/** `null` while the prerendered page is still starting up and the browser's session isn't known yet. */
export function useSignedIn() {
  return useSyncExternalStore<boolean | null>(onSessionChange, () => currentSession() !== null, () => null);
}
