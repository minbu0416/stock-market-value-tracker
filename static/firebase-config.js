/**
 * Firebase web config for Portfolio Manager (portfolio-manager-21d62).
 * This client config is public by design; security comes from Auth + Firestore rules.
 */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyB-xt091_XKCzRDp1kFPLtd3vByyYOLctI",
  authDomain: "portfolio-manager-21d62.firebaseapp.com",
  projectId: "portfolio-manager-21d62",
  storageBucket: "portfolio-manager-21d62.firebasestorage.app",
  messagingSenderId: "1043793313138",
  appId: "1:1043793313138:web:eed04169bbac4a8b8a71eb",
};

window.firebaseConfigured = function firebaseConfigured() {
  const c = window.FIREBASE_CONFIG || {};
  return Boolean(
    c.apiKey &&
      c.apiKey !== "YOUR_API_KEY" &&
      c.projectId &&
      c.projectId !== "YOUR_PROJECT_ID"
  );
};
