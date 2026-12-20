import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import {
  calendlyEventSchema,
  calendlyEventDay,
  ownsCalendlyAccount,
  type CalendlyEvent,
} from "./calendly";
export const getCalendlyBookings = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const result = {
      events: [] as CalendlyEvent[],
      schedulingUrl: "",
      timezone: "",
      error: "",
      incomplete: false,
    };
    try {
      const { calendlyGet, calendlyAccountSchema } = await import("./calendly.server");
      const { data: auth, error } = await context.supabase.auth.getUser();
      if (error || !auth.user) throw new Error("Please sign in again.");
      const account = calendlyAccountSchema.parse(await calendlyGet("/users/me")).resource;
      // A workspace connector is shared infrastructure, never permission for every app user.
      if (
        !ownsCalendlyAccount(
          auth.user.email_confirmed_at ? auth.user.email : undefined,
          account.email,
        )
      ) {
        return {
          ...result,
          error:
            "Calendly bookings are private. Sign in with the verified email used by the connected Calendly account.",
        };
      }
      const profile = await context.supabase
        .from("profiles")
        .select("timezone")
        .eq("id", context.userId)
        .single();
      if (profile.error) throw new Error("Could not load your business timezone.");
      const timezone = profile.data.timezone;
      new Intl.DateTimeFormat("en", { timeZone: timezone });
      const day = new Date(`${data.day}T00:00:00Z`);
      if (!Number.isFinite(day.getTime())) throw new Error("Choose a valid date.");
      const query: Record<string, string> = {
        user: account.uri,
        count: "100",
        sort: "start_time:asc",
        min_start_time: new Date(day.getTime() - 86400000).toISOString(),
        max_start_time: new Date(day.getTime() + 172800000).toISOString(),
      };
      const schema = z.object({
        collection: z.array(calendlyEventSchema),
        pagination: z.object({ next_page_token: z.string().nullable().optional() }),
      });
      const events: CalendlyEvent[] = [];
      let token: string | null | undefined;
      for (let page = 0; page < 10; page++) {
        const response = schema.parse(
          await calendlyGet("/scheduled_events", {
            ...query,
            ...(token ? { page_token: token } : {}),
          }),
        );
        events.push(
          ...response.collection.filter((event) => calendlyEventDay(event, timezone) === data.day),
        );
        token = response.pagination.next_page_token;
        if (!token) break;
      }
      return {
        ...result,
        events: [...new Map(events.map((e) => [e.uri, e])).values()],
        schedulingUrl: account.scheduling_url,
        timezone,
        incomplete: Boolean(token),
      };
    } catch (error) {
      return {
        ...result,
        error: error instanceof Error ? error.message : "Calendly bookings could not be loaded.",
      };
    }
  });
