import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendlyPanel } from "@/components/booking/calendly-panel";
import { Dashboard } from "@/components/booking/dashboard";
import { searchSchema, type Appointment } from "@/lib/booking";
import {
  getWorkspace,
  getAppointments,
  saveAppointment,
  setAppointmentStatus,
  saveProfile,
  addStaff,
} from "@/lib/booking.functions";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
const workspaceOptions = () =>
  queryOptions({ queryKey: ["workspace"], queryFn: () => getWorkspace() });
const appointmentsOptions = (day: string) =>
  queryOptions({
    queryKey: ["appointments", day],
    queryFn: () => getAppointments({ data: { day } }),
  });
export const Route = createFileRoute("/_authenticated/workspace")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ day: search.day }),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(workspaceOptions()),
      context.queryClient.ensureQueryData(appointmentsOptions(deps.day)),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Your business workspace · Mawidi" },
      { name: "description", content: "Manage your business appointments, clients and team." },
      { property: "og:title", content: "Mawidi business workspace" },
      { property: "og:description", content: "Appointments, made personal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  errorComponent: ({ error, reset }) => <WorkspaceError error={error} reset={reset} />,
  notFoundComponent: () => <p>Workspace not found.</p>,
  component: Workspace,
});
function WorkspaceError({ error, reset }: { error: unknown; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>We couldn’t load your workspace.</h1>
        <p>{error instanceof Error ? error.message : "Please try again."}</p>
        <button
          className="primary-button"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
function Workspace() {
  const { userId } = Route.useRouteContext();
  const search = Route.useSearch(),
    navigate = Route.useNavigate(),
    client = useQueryClient();
  const { data } = useSuspenseQuery(workspaceOptions()),
    appointments = useSuspenseQuery(appointmentsOptions(search.day));
  const book = useMutation({
      mutationFn: useServerFn(saveAppointment),
      onSuccess: () => client.invalidateQueries({ queryKey: ["appointments"] }),
    }),
    status = useMutation({
      mutationFn: useServerFn(setAppointmentStatus),
      onSuccess: () => client.invalidateQueries({ queryKey: ["appointments"] }),
      onError: (e) => toast.error(e.message),
    }),
    profile = useMutation({
      mutationFn: useServerFn(saveProfile),
      onSuccess: () => client.invalidateQueries({ queryKey: ["workspace"] }),
    }),
    staff = useMutation({
      mutationFn: useServerFn(addStaff),
      onSuccess: () => client.invalidateQueries({ queryKey: ["workspace"] }),
    });
  const bookings: Appointment[] = appointments.data.map((b) => ({
    ...b,
    client_email: b.client_email ?? "",
    booking_time: b.booking_time.slice(0, 5),
    status: ["Confirmed", "Pending", "Completed", "Cancelled"].includes(b.status)
      ? (b.status as Appointment["status"])
      : "Pending",
  }));
  return (
    <Dashboard
      demo={false}
      bookingProvider={<CalendlyPanel day={search.day} userId={userId} />}
      bookings={bookings}
      profile={data.profile}
      staff={data.staff}
      {...search}
      onSearch={(v) => {
        void navigate({ search: (prev) => ({ ...prev, ...v }) });
      }}
      onBook={async (b) => {
        await book.mutateAsync({ data: b });
      }}
      onStatus={(id, s) => status.mutate({ data: { id, status: s } })}
      onProfile={async (p) => {
        await profile.mutateAsync({
          data: {
            ...p,
            currency: p.currency as "AED" | "GBP" | "EUR" | "SAR" | "QAR" | "KWD",
            business_type: p.business_type as "salon" | "clinic",
          },
        });
      }}
      onStaff={async (s) => {
        await staff.mutateAsync({ data: s });
      }}
      onSignOut={() => {
        void (async () => {
          await client.cancelQueries();
          client.clear();
          await supabase.auth.signOut();
          await navigate({ to: "/auth", replace: true });
        })();
      }}
    />
  );
}
