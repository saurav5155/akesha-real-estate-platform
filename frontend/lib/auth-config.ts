const required = ["AUTH_SECRET", "AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET", "GOOGLE_APPS_SCRIPT_URL", "GATEWAY_HMAC_SECRET"];

/** Server only. Reports whether sign-in can work, without revealing which setting is missing. */
export function isAuthConfigured() {
  return required.every((name) => Boolean(process.env[name]?.trim()));
}
