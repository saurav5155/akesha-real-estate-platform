const messages = {
  InvalidGoogleLogin: "Google sign-in wasn't completed or the account's email isn't verified. Please try again.",
  AdminNotRegistered: "This Google account isn't registered as an administrator. Ask the Super Admin to add it, or use another account.",
  AdminInactive: "This administrator account is inactive. Ask the Super Admin to reactivate it.",
  BackendUnavailable: "The administrator service is temporarily unavailable. Please try again in a few minutes.",
  AuthConfiguration: "Administrator sign-in isn't fully configured. Please contact the site owner.",
  SessionEnded: "Your session has ended. Please sign in again.",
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
  AUTH_NOT_CONFIGURED: "AuthConfiguration",
  SIGN_IN_REQUIRED: "SessionEnded",
};

function errorFor(code?: string): LoginError {
  return (code && Object.hasOwn(byCode, code) && byCode[code]) || "SignInFailed";
}

export function loginErrorPath(code?: string) {
  return `/admin/login?error=${errorFor(code)}`;
}

export function loginErrorForCode(code?: string) {
  return messages[errorFor(code)];
}

/** Turns the login page's untrusted `error` parameter into fixed text. */
export function loginErrorMessage(error: string | null | undefined) {
  if (!error) return "";
  return Object.hasOwn(messages, error) ? messages[error as LoginError] : messages.SignInFailed;
}
