import { describe, expect, it } from "vitest";
import { bookingSchema, demoBookings, type Appointment } from "@/lib/booking";
import {
  calendarInvite,
  emailMessageUrl,
  googleCalendarUrl,
  whatsappMessageUrl,
} from "@/lib/messaging";

const business = { business_name: "Bloom Clinic & Salon", timezone: "Asia/Dubai" };
const booking: Appointment = {
  ...demoBookings[0]!,
  client_email: "amira@example.com",
};

describe("Temporary appointment messaging", () => {
  it("opens WhatsApp with the international number and a prepared reminder", () => {
    const url = new URL(whatsappMessageUrl(booking, business));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/971501234561");
    expect(url.searchParams.get("text")).toContain("Hi Amira");
    expect(url.searchParams.get("text")).toContain("19 Dec 2026 at 09:00");
  });

  it("prepares email only when a client address is saved", () => {
    const url = emailMessageUrl(booking, business);
    expect(url).toContain("mailto:amira@example.com");
    expect(decodeURIComponent(url ?? "")).toContain("Add this appointment to Google Calendar");
    expect(emailMessageUrl({ ...booking, client_email: undefined }, business)).toBeNull();
  });

  it("keeps calendar times in the business timezone and applies the duration", () => {
    const url = new URL(googleCalendarUrl(booking, business));
    expect(url.searchParams.get("dates")).toBe("20261219T090000/20261219T100000");
    expect(url.searchParams.get("ctz")).toBe("Asia/Dubai");
  });

  it("creates a calendar file with escaped text and the appointment duration", () => {
    const invite = calendarInvite(
      { ...booking, client_name: "Amira, Hassan", service: "Skin; consultation" },
      business,
      new Date("2026-12-18T08:30:00Z"),
    );
    expect(invite).toContain("DTSTAMP:20261218T083000Z");
    expect(invite).toContain("DTSTART;TZID=Asia/Dubai:20261219T090000");
    expect(invite).toContain("DTEND;TZID=Asia/Dubai:20261219T100000");
    expect(invite).toContain("SUMMARY:Skin\\; consultation at Bloom Clinic & Salon");
    expect(invite).toContain("DESCRIPTION:Hi Amira\\, a friendly reminder");
    expect(invite.endsWith("\r\n")).toBe(true);
  });

  it("accepts a blank optional email and rejects an invalid address", () => {
    expect(bookingSchema.safeParse({ ...booking, client_email: "" }).success).toBe(true);
    expect(bookingSchema.safeParse({ ...booking, client_email: "not-an-email" }).success).toBe(
      false,
    );
  });
});
