import { describe, it, expect } from "vitest";
import { ownsCalendlyAccount, calendlyEventDay } from "@/lib/calendly";
describe("Calendly booking privacy and dates", () => {
  it("exposes connected bookings only to the verified account owner", () => {
    expect(ownsCalendlyAccount("owner@example.com", "OWNER@example.com")).toBe(true);
    expect(ownsCalendlyAccount("other@example.com", "owner@example.com")).toBe(false);
    expect(ownsCalendlyAccount(undefined, "owner@example.com")).toBe(false);
  });
  it("uses business timezone rather than UTC for the chosen booking date", () => {
    expect(
      calendlyEventDay(
        {
          uri: "event",
          name: "Consultation",
          status: "active",
          start_time: "2026-12-19T23:00:00Z",
          end_time: "2026-12-20T00:00:00Z",
        },
        "Asia/Dubai",
      ),
    ).toBe("2026-12-20");
  });
});
