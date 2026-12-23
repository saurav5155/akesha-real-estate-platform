const messages = {
  InvalidGoogleLogin: "Google sign-in wasn't completed or the account's email isn't verified. Please try again.",
  AdminNotRegistered: "This Google account isn't registered as an administrator. Ask the Super Admin to add it, or use another account.",
  AdminInactive: "This administrator account is inactive. Ask the Super Admin to reactivate it.",
  BackendUnavailable: "The administrator service is temporarily unavailable. Please try again in a few minutes.",
  AuthConfiguration: "Administrator sign-in isn't fully configured. Please contact the site owner.",
  AccessDenied: "This Google account doesn't have administrator access.",
  SignInFailed: "Sign-in couldn't be completed. Please try again.",
} as const;

export type LoginError = keyof typeof messages;

const byCode: Record<string, LoginError> = {
  INVALID_GOOGLE_LOGIN: "InvalidGoogleLogin",
  ADMIN_NOT_REGISTERED: "AdminNotRegistered",
  ADMIN_INACTIVE: "AdminInactive",
  BACKEND_UNAVAILABLE: "BackendUnavailable",
  INTERNAL_ERROR: "BackendUnavailable",
  BACKEND_NOT_CONFIGURED: "AuthConfiguration",
  GATEWAY_NOT_CONFIGURED: "AuthConfiguration",
  GATEWAY_REJECTED: "AuthConfiguration",
  AUTH_NOT_CONFIGURED: "AuthConfiguration",
  ACCESS_DENIED: "AccessDenied",
};

export function loginErrorPath(code?: string) {
  return `/admin/login?error=${(code && Object.hasOwn(byCode, code) && byCode[code]) || "SignInFailed"}`;
}

/** Turns the login page's untrusted `error` parameter into fixed text. Handles Auth.js's own error names too. */
export function loginErrorMessage(error: string | undefined, configured: boolean) {
  if (!configured) return messages.AuthConfiguration;
  if (!error) return "";
  if (error === "OAuthCallbackError") return messages.InvalidGoogleLogin;
  // Auth.js reports any internal failure as "Configuration", including an expired sign-in attempt.
  return Object.hasOwn(messages, error) ? messages[error as LoginError] : messages.SignInFailed;
}
