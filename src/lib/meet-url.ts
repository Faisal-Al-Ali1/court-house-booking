import { isHttpUrl } from "./placeholder-content.ts";

export function readMeetUrl(
  env: Readonly<Record<string, string | undefined>> = process.env,
): string | null {
  const value = env.MEET_URL?.trim();
  if (value && isHttpUrl(value)) {
    return value;
  }
  console.error("meet link not configured");
  return null;
}

export function meetUrlForConfirmed(
  confirmedSlotId: string | null,
  read: () => string | null = readMeetUrl,
): string | null {
  return confirmedSlotId === null ? null : read();
}
