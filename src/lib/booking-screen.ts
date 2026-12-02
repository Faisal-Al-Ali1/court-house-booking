export type BookingScreen = "confirmation" | "closed" | "full" | "form";

export function resolveScreen(input: {
  booked: boolean;
  closed: boolean;
  everyUnavailable: boolean;
}): BookingScreen {
  if (input.booked) {
    return "confirmation";
  }
  if (input.closed) {
    return "closed";
  }
  return input.everyUnavailable ? "full" : "form";
}
