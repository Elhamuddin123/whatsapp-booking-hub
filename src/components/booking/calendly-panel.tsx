import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCalendlyBookings } from "@/lib/calendly.functions";
export function CalendlyPanel({ day, userId }: { day: string; userId: string }) {
  const load = useServerFn(getCalendlyBookings);
  const query = useQuery({
    queryKey: ["calendly", userId, day],
    queryFn: () => load({ data: { day } }),
    staleTime: 60000,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const data = query.data;
  return (
    <section className="panel calendly-panel" aria-label="Calendly bookings">
      <div className="panel-title">
        <h2>
          Calendly bookings <span className="count-chip">{data?.events.length ?? 0}</span>
        </h2>
        <button
          className="text-button"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {query.isFetching ? "Refreshing…" : "Refresh Calendly"}
        </button>
      </div>
      <p>
        Interim booking provider · {day}
        {data?.timezone ? ` · ${data.timezone}` : ""}. Bookings are read-only here; manage changes
        in Calendly.
      </p>
      {query.isPending && <p role="status">Loading Calendly bookings…</p>}
      {(query.error || data?.error) && <p role="alert">{query.error?.message || data?.error}</p>}
      {data?.schedulingUrl && (
        <div className="calendly-actions">
          <a
            className="primary-button"
            href={data.schedulingUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Calendly booking page
          </a>
          <a
            className="text-button"
            href="https://calendly.com/app/scheduled_events/user/me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Manage in Calendly
          </a>
        </div>
      )}
      {data && !data.error && !data.events.length && (
        <p>
          No Calendly bookings on this date. Use the appointment date below to choose another day.
        </p>
      )}
      {data?.incomplete && (
        <p role="status">
          This is a partial list. Open Calendly to see all bookings for this busy period.
        </p>
      )}
      {data?.events.map((event) => (
        <article className="calendly-event" key={event.uri}>
          <strong>{event.name}</strong>
          <span>
            {new Intl.DateTimeFormat("en-GB", {
              timeZone: data.timezone,
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(event.start_time))}{" "}
            –{" "}
            {new Intl.DateTimeFormat("en-GB", {
              timeZone: data.timezone,
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(event.end_time))}
          </span>
          <span>
            {event.status === "canceled"
              ? "Cancelled"
              : event.status === "active"
                ? "Confirmed"
                : event.status}
          </span>
        </article>
      ))}
    </section>
  );
}
