/**
 * Birthday opening settings.
 * The yearly birthday opening is enabled for December 4.
 * Set both month and day to null to disable it temporarily.
 */
export const BIRTHDAY_MONTH: number | null = 12;
export const BIRTHDAY_DAY: number | null = 4;
export const BIRTHDAY_TIME_ZONE = "Asia/Kolkata";
export const BIRTHDAY_OPENING_DURATION_MS = 13_000;

export function isConfiguredBirthday(date = new Date()) {
  if (BIRTHDAY_MONTH === null || BIRTHDAY_DAY === null) return false;

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: BIRTHDAY_TIME_ZONE,
      month: "numeric",
      day: "numeric",
    }).formatToParts(date);
    const month = Number(parts.find((part) => part.type === "month")?.value);
    const day = Number(parts.find((part) => part.type === "day")?.value);
    return month === BIRTHDAY_MONTH && day === BIRTHDAY_DAY;
  } catch {
    return false;
  }
}
