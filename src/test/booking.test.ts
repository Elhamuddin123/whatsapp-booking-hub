import { describe, it, expect } from "vitest";
import { bookingSchema, demoBookings, filterBookings } from "@/lib/booking";
describe("Booking rules", () => {
  it("requires international WhatsApp phone numbers", () => {
    expect(bookingSchema.safeParse({ ...demoBookings[0], phone: "0501234567" }).success).toBe(
      false,
    );
    expect(bookingSchema.safeParse({ ...demoBookings[0], phone: "+971501234567" }).success).toBe(
      true,
    );
  });
  it("shows appointments on the chosen date only", () => {
    expect(filterBookings(demoBookings, "2026-12-20", "")).toHaveLength(0);
    expect(filterBookings(demoBookings, "2026-12-19", "")).toHaveLength(6);
  });
  it("finds clients and services case-insensitively", () => {
    expect(filterBookings(demoBookings, "2026-12-19", "SOPHIE").map((b) => b.client_name)).toEqual([
      "Sophie Williams",
    ]);
    expect(filterBookings(demoBookings, "2026-12-19", "hydrafacial")).toHaveLength(1);
  });
});
