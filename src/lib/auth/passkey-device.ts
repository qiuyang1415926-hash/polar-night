"use client";

import { useSyncExternalStore } from "react";

/** A hint only: this browser once signed in with a passkey, so lead with the fingerprint button. */
const key = "polar-night.passkey-device";

export function passkeySupported() {
  return typeof window !== "undefined" && window.isSecureContext && typeof window.PublicKeyCredential === "function";
}

export function usesPasskeyHere() {
  try { return localStorage.getItem(key) === "1"; } catch { return false; }
}

export function rememberPasskeyDevice(on = true) {
  try { if (on) localStorage.setItem(key, "1"); else localStorage.removeItem(key); } catch { /* private mode */ }
}

const never = () => () => {};
/** Browser-only facts, read without a mismatch on the server render. */
export function usePasskeyDevice() {
  const supported = useSyncExternalStore(never, passkeySupported, () => false);
  const usedHere = useSyncExternalStore(never, usesPasskeyHere, () => false);
  return { supported, usedHere };
}
