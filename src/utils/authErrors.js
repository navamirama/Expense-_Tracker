const COMMON_MESSAGES = {
  "auth/network-request-failed":
    "Could not reach the sign-in service. Check your internet connection and try again.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/user-disabled": "This account has been disabled. Please contact support.",
  "auth/operation-not-allowed": "This sign-in method is not available right now.",
};

const EMAIL_MESSAGES = {
  // Same wording for all three, so nobody can test which emails have accounts
  "auth/invalid-credential": "Incorrect email or password. Please try again.",
  "auth/wrong-password": "Incorrect email or password. Please try again.",
  "auth/user-not-found": "Incorrect email or password. Please try again.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/email-already-in-use":
    "An account with this email already exists. Log in instead, or use Continue with Google.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/password-does-not-meet-requirements": "Please choose a stronger password.",
};

const GOOGLE_MESSAGES = {
  "auth/unauthorized-domain": "Google sign-in is not set up for this web address.",
  "auth/popup-blocked":
    "Popup was blocked by your browser. Allow popups for this site and try again.",
  "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
  "auth/cancelled-popup-request": "Google sign-in was closed before it finished.",
  "auth/invalid-credential": "Google sign-in could not be completed. Please try again.",
  "auth/account-exists-with-different-credential":
    "This email already has an account. Log in with your email and password instead.",
};

export const getEmailAuthError = (error, fallback) =>
  EMAIL_MESSAGES[error?.code] || COMMON_MESSAGES[error?.code] || fallback;

export const getGoogleAuthError = (error, fallback) =>
  GOOGLE_MESSAGES[error?.code] || COMMON_MESSAGES[error?.code] || fallback;
