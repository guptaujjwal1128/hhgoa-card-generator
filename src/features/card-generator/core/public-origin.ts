export const resolvePublicOrigin = (
  requestHeaders: Headers,
  configuredOrigin?: string,
  requestUrl?: string,
) => {
  const configured = configuredOrigin?.trim().replace(/\/$/, "");
  if (configured) {
    return configured;
  }

  const forwardedHost = requestHeaders
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost || requestHeaders.get("host")?.trim();
  if (host) {
    const forwardedProtocol = requestHeaders
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim();
    const protocol =
      forwardedProtocol ||
      (host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https");
    return `${protocol}://${host}`;
  }

  return requestUrl ? new URL(requestUrl).origin : "http://localhost:3000";
};
