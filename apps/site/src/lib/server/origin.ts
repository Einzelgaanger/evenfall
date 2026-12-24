// Where this site is being opened. Password-reset mail has to come back here, not to a guessed address.
export function siteOrigin(req: Request) {
  const url = new URL(req.url);
  const host = (req.headers.get("x-forwarded-host") || req.headers.get("host") || url.host).split(",")[0].trim();
  const proto = (req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "") || "https").split(",")[0].trim();
  if (!/^[a-z0-9.-]+(?::\d+)?$/i.test(host) || (proto !== "http" && proto !== "https")) return null;
  return `${proto}://${host}`;
}
