type Translate = (
  key: string,
  values?: Record<string, string | number>,
) => string;

export function calendarPlace(
  t: Translate,
  meetUrl: string | null,
): { location: string; description: string | undefined } {
  if (meetUrl === null) {
    return {
      location: t("confirmation.calendarLocation"),
      description: undefined,
    };
  }
  return {
    location: meetUrl,
    description: t("confirmation.calendarJoin", { url: meetUrl }),
  };
}
