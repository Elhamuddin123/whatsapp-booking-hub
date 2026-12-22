import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Dashboard, type Profile, type Staff } from "@/components/booking/dashboard";
import { demoBookings, searchSchema } from "@/lib/booking";
export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Mawidi · A little less admin. More care." },
      {
        name: "description",
        content:
          "Simple appointment reminders by WhatsApp and email for clinics and salons in the Gulf, UK and Europe.",
      },
      { property: "og:title", content: "Mawidi · WhatsApp and email reminders" },
      {
        property: "og:description",
        content: "One welcoming workspace for your appointments, clients and team.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Index() {
  const search = Route.useSearch(),
    navigate = Route.useNavigate();
  const [bookings, setBookings] = useState(demoBookings),
    [profile, setProfile] = useState<Profile>({
      business_name: "Bloom Clinic & Salon",
      display_name: "Elham Mukhtari",
      timezone: "Asia/Dubai",
      currency: "AED",
      business_type: "salon",
    }),
    [staff, setStaff] = useState<Staff[]>([
      { id: "1", name: "Dr. Sarah", specialty: "Skin specialist" },
      { id: "2", name: "Nour Ali", specialty: "Hair stylist" },
      { id: "3", name: "Maya Chen", specialty: "Nail artist" },
    ]);
  return (
    <Dashboard
      demo
      bookings={bookings}
      profile={profile}
      staff={staff}
      {...search}
      onSearch={(v) => {
        void navigate({ search: (prev) => ({ ...prev, ...v }) });
      }}
      onBook={async (b) => {
        setBookings((prev) => [...prev, { ...b, id: crypto.randomUUID() }]);
      }}
      onStatus={(id, status) =>
        setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)))
      }
      onProfile={async (p) => setProfile(p)}
      onStaff={async (s) => setStaff((prev) => [...prev, { ...s, id: crypto.randomUUID() }])}
    />
  );
}
