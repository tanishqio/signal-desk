/** Demo key used when ACCESS_KEY is unset. Documented in the README. */
export const DEMO_ACCESS_KEY = "signal-desk-demo-key";

export function accessKey(): string {
  return process.env.ACCESS_KEY?.trim() || DEMO_ACCESS_KEY;
}

export function readPresentedKey(request: Request): string {
  const header = request.headers.get("authorization") ?? "";
  if (header.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  return (
    request.headers.get("x-api-key")?.trim() ||
    request.headers.get("x-auth-token")?.trim() ||
    ""
  );
}

export function mcpAuthorized(request: Request): boolean {
  const presented = readPresentedKey(request);
  return presented.length > 0 && presented === accessKey();
}
