import type { Appointment } from "./booking";

export type MessagingBusiness = {
  business_name: string;
  timezone: string;
};

function firstName(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? name;
  return first.replace(/,+$/g, "") || name;
}

function dateLabel(booking: Appointment) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${booking.booking_date}T12:00:00Z`));
}

export function reminderMessage(booking: Appointment, business: MessagingBusiness) {
  return `Hi ${firstName(booking.client_name)}, a friendly reminder from ${business.business_name} about your ${booking.service} appointment on ${dateLabel(booking)} at ${booking.booking_time.slice(0, 5)} with ${booking.staff_name}. Please reply if you need to reschedule. We look forward to seeing you!`;
}

export function whatsappMessageUrl(booking: Appointment, business: MessagingBusiness) {
  const phone = booking.phone.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(reminderMessage(booking, business))}`;
}

function localDateTime(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}`;
}

function appointmentDates(booking: Appointment) {
  const start = new Date(`${booking.booking_date}T${booking.booking_time.slice(0, 5)}:00Z`);
  const end = new Date(start.getTime() + booking.duration_minutes * 60_000);
  return { start: localDateTime(start), end: localDateTime(end) };
}

export function googleCalendarUrl(booking: Appointment, business: MessagingBusiness) {
  const dates = appointmentDates(booking);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${booking.service} at ${business.business_name}`,
    dates: `${dates.start}/${dates.end}`,
    ctz: business.timezone,
    details: `Appointment with ${booking.staff_name}. Client: ${booking.client_name}.`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function emailMessageUrl(booking: Appointment, business: MessagingBusiness) {
  if (!booking.client_email) return null;
  const subject = `Your ${booking.service} appointment · ${business.business_name}`;
  const body = `${reminderMessage(booking, business)}\n\nAdd this appointment to Google Calendar:\n${googleCalendarUrl(booking, business)}`;
  return `mailto:${booking.client_email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function escapeCalendarText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll("\n", "\\n");
}

export function calendarInvite(
  booking: Appointment,
  business: MessagingBusiness,
  now = new Date(),
) {
  const dates = appointmentDates(booking);
  const stamp = `${localDateTime(now)}Z`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mawidi//Appointment Reminder//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${escapeCalendarText(booking.id)}@mawidi.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${business.timezone}:${dates.start}`,
    `DTEND;TZID=${business.timezone}:${dates.end}`,
    `SUMMARY:${escapeCalendarText(`${booking.service} at ${business.business_name}`)}`,
    `DESCRIPTION:${escapeCalendarText(reminderMessage(booking, business))}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export async function deliverCalendarInvite(booking: Appointment, business: MessagingBusiness) {
  const blob = new Blob([calendarInvite(booking, business)], {
    type: "text/calendar;charset=utf-8",
  });
  const safeName = booking.client_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const filename = `mawidi-${safeName || "appointment"}-${booking.booking_date}.ics`;
  const file = new File([blob], filename, { type: blob.type });
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}
