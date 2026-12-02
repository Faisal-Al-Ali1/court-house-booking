import type { Result } from "../core/types/results/results.ts";
import type { Booking } from "../repositories/bookings/types.ts";
import {
  resolveConfirmedSlot,
  resolveHeldSlot,
} from "./resolve-confirmed-slot.ts";
import { verifyRef } from "./signed-ref.ts";

export type ConfirmFromRequestInput = {
  booked: string | string[] | undefined;
  cookie: string | undefined;
  getSecret: () => string;
  loadActive: () => Promise<Result<Booking[]>>;
};

export type ConfirmedSlotForPageInput = ConfirmFromRequestInput & {
  closed: boolean;
  isValidSlotId: (id: string) => boolean;
};

function verifiedCookieEmail(
  cookie: string,
  getSecret: () => string,
): string | null {
  let secret: string;
  try {
    secret = getSecret();
  } catch (error) {
    console.error("booking confirmation disabled: session secret unusable", {
      name: error instanceof Error ? error.name : typeof error,
      message: error instanceof Error ? error.message : undefined,
    });
    return null;
  }
  return verifyRef(cookie, secret);
}

function activeOf(result: Result<Booking[]>): Booking[] {
  return result.type === "failure" ? [] : (result.data ?? []);
}

export async function confirmFromRequest({
  booked,
  cookie,
  getSecret,
  loadActive,
}: ConfirmFromRequestInput): Promise<string | null> {
  if (typeof booked !== "string" || !cookie) {
    return null;
  }
  const email = verifiedCookieEmail(cookie, getSecret);
  if (email === null) {
    return null;
  }
  return resolveConfirmedSlot({
    booked,
    cookieEmail: email,
    activeBookings: activeOf(await loadActive()),
  });
}

export async function confirmedSlotForPage({
  booked,
  cookie,
  closed,
  isValidSlotId,
  getSecret,
  loadActive,
}: ConfirmedSlotForPageInput): Promise<string | null> {
  const hasBooked = typeof booked === "string";
  if (!cookie || (!hasBooked && !closed)) {
    return null;
  }
  const email = verifiedCookieEmail(cookie, getSecret);
  if (email === null) {
    return null;
  }
  const activeBookings = activeOf(await loadActive());
  const confirmed = hasBooked
    ? resolveConfirmedSlot({ booked, cookieEmail: email, activeBookings })
    : null;
  if (confirmed !== null || !closed) {
    return confirmed;
  }
  const held = resolveHeldSlot({ cookieEmail: email, activeBookings });
  return held !== null && isValidSlotId(held) ? held : null;
}
