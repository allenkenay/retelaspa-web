export function getSiteBaseUrl() {
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    process.env.APP_URL?.trim();

  if (fromEnv) {
    return fromEnv.replace(/\/+$/, "");
  }

  return process.env.NODE_ENV === "production"
    ? "https://retelamodacircular.cl"
    : "http://localhost:3000";
}
