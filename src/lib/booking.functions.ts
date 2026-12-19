import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { bookingSchema } from "./booking";
import { z } from "zod";
export const getWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, staff] = await Promise.all([
      context.supabase.from("profiles").select("*").eq("id", context.userId).single(),
      context.supabase.from("staff_profiles").select("*").order("name").limit(100),
    ]);
    if (profile.error) throw new Error("Could not load your business profile.");
    if (staff.error) throw new Error("Could not load your team.");
    return { profile: profile.data, staff: staff.data };
  });
export const getAppointments = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("appointments")
      .select("*")
      .eq("booking_date", data.day)
      .order("booking_time")
      .order("id")
      .limit(500);
    if (result.error) throw new Error("Could not load appointments.");
    return result.data;
  });
export const saveAppointment = createServerFn({ method: "POST" })
  .inputValidator((d) => bookingSchema.parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("appointments")
      .insert({ ...data, owner_id: context.userId })
      .select()
      .single();
    if (result.error) throw new Error("Could not save the appointment. Please try again.");
    return result.data;
  });
export const setAppointmentStatus = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ id: z.string().uuid(), status: bookingSchema.shape.status }).parse(d),
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("appointments")
      .update({ status: data.status })
      .eq("id", data.id)
      .select()
      .single();
    if (result.error) throw new Error("Could not update appointment.");
    return result.data;
  });
export const saveProfile = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        business_name: z.string().trim().min(2),
        display_name: z.string().trim().min(2),
        timezone: z.string().min(1),
        currency: z.enum(["AED", "GBP", "EUR", "SAR", "QAR", "KWD"]),
        business_type: z.enum(["salon", "clinic"]),
      })
      .parse(d),
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("profiles")
      .update(data)
      .eq("id", context.userId)
      .select()
      .single();
    if (result.error) throw new Error("Could not save profile.");
    return result.data;
  });
export const addStaff = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ name: z.string().trim().min(2), specialty: z.string().trim().min(2) }).parse(d),
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("staff_profiles")
      .insert({ ...data, owner_id: context.userId })
      .select()
      .single();
    if (result.error) throw new Error("Could not add team member.");
    return result.data;
  });
