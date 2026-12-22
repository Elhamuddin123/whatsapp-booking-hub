import { z } from "zod";
export const bookingSchema = z.object({
  client_name: z.string().trim().min(2),
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/, "Use an international number, e.g. +971501234567"),
  client_email: z
    .string()
    .trim()
    .email("Enter a valid client email address")
    .or(z.literal(""))
    .optional(),
  service: z.string().trim().min(1),
  staff_name: z.string().trim().min(1),
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  booking_time: z.string().regex(/^\d{2}:\d{2}$/),
  duration_minutes: z.number().int().min(5).max(240),
  status: z.enum(["Confirmed", "Pending", "Completed", "Cancelled"]),
});
export type BookingInput = z.infer<typeof bookingSchema>;
export type Appointment = BookingInput & { id: string };
export const searchSchema = z.object({
  tab: z.string().default("overview").catch("overview"),
  q: z.string().default("").catch(""),
  day: z.string().default("2026-12-19").catch("2026-12-19"),
});
export function filterBookings(bookings: Appointment[], day: string, query: string) {
  return bookings.filter(
    (b) =>
      b.booking_date === day &&
      `${b.client_name} ${b.service} ${b.staff_name}`.toLowerCase().includes(query.toLowerCase()),
  );
}
export const demoBookings: Appointment[] = [
  {
    id: "1",
    client_name: "Amira Hassan",
    phone: "+971501234561",
    client_email: "amira@example.com",
    service: "Hydrafacial",
    staff_name: "Dr. Sarah",
    booking_date: "2026-12-19",
    booking_time: "09:00",
    duration_minutes: 60,
    status: "Completed",
  },
  {
    id: "2",
    client_name: "Layla Ahmed",
    phone: "+971501234562",
    service: "Haircut & styling",
    staff_name: "Nour Ali",
    booking_date: "2026-12-19",
    booking_time: "09:30",
    duration_minutes: 45,
    status: "Completed",
  },
  {
    id: "3",
    client_name: "Sophie Williams",
    phone: "+971501234563",
    service: "Skin consultation",
    staff_name: "Dr. Sarah",
    booking_date: "2026-12-19",
    booking_time: "10:00",
    duration_minutes: 30,
    status: "Confirmed",
  },
  {
    id: "4",
    client_name: "Fatima Al Mansoori",
    phone: "+971501234564",
    service: "Manicure & pedicure",
    staff_name: "Maya Chen",
    booking_date: "2026-12-19",
    booking_time: "10:30",
    duration_minutes: 60,
    status: "Confirmed",
  },
  {
    id: "5",
    client_name: "Olivia Taylor",
    phone: "+971501234565",
    service: "Laser treatment",
    staff_name: "Dr. Sarah",
    booking_date: "2026-12-19",
    booking_time: "11:00",
    duration_minutes: 45,
    status: "Pending",
  },
  {
    id: "6",
    client_name: "Zainab Khalid",
    phone: "+971501234566",
    service: "Hair color",
    staff_name: "Nour Ali",
    booking_date: "2026-12-19",
    booking_time: "11:30",
    duration_minutes: 90,
    status: "Confirmed",
  },
];
