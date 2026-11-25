export const ownerTotpName = "Yang Planet · Author";

export function getOwnerTotpConfig() {
  const email = process.env.SITE_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.SITE_OWNER_AUTH_PASSWORD;
  if (!email || !password || password.length < 32 || Buffer.byteLength(password) > 72) return null;
  return { email, password };
}

export function parseTotpCode(value: unknown) {
  if (typeof value !== "string" || value.length > 12) return null;
  const code = value.replace(/\s/g, "");
  return /^[0-9]{6}$/.test(code) ? code : null;
}
