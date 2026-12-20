import { z } from "zod";
export const calendlyEventSchema = z.object({
  uri: z.string(),
  name: z.string(),
  status: z.string(),
  start_time: z.string(),
  end_time: z.string(),
});
export type CalendlyEvent = z.infer<typeof calendlyEventSchema>;
export function ownsCalendlyAccount(verifiedEmail: string | undefined, calendlyEmail: string) {
  return Boolean(
    verifiedEmail && verifiedEmail.trim().toLowerCase() === calendlyEmail.trim().toLowerCase(),
  );
}
export function calendlyEventDay(event: CalendlyEvent, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(event.start_time));
  const value = (kind: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === kind)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}
