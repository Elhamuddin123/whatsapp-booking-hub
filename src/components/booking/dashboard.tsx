import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  CreditCard,
  LayoutDashboard,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Settings2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MessagingActions } from "./messaging-actions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bookingSchema, filterBookings, type Appointment, type BookingInput } from "@/lib/booking";
import { toast } from "sonner";
export type Profile = {
  business_name: string;
  display_name: string;
  timezone: string;
  currency: string;
  business_type: string;
};
export type Staff = { id: string; name: string; specialty: string };
type Props = {
  demo: boolean;
  bookings: Appointment[];
  profile: Profile;
  staff: Staff[];
  tab: string;
  q: string;
  day: string;
  onSearch: (value: { tab?: string; q?: string; day?: string }) => void;
  onBook: (b: BookingInput) => Promise<void>;
  onStatus: (id: string, status: Appointment["status"]) => void;
  onProfile: (p: Profile) => Promise<void>;
  onStaff: (s: { name: string; specialty: string }) => Promise<void>;
  onSignOut?: () => void;
  bookingProvider?: import("react").ReactNode;
};
const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "whatsapp", label: "WhatsApp & email", icon: MessageCircle },
  { id: "clients", label: "Clients", icon: Users },
  { id: "reminders", label: "Reminders", icon: Bell },
  { id: "payments", label: "Payments", icon: CreditCard },
];
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <CalendarDays size={22} />
      </span>
      <span>
        mawidi<span className="brand-dot">.</span>
      </span>
    </div>
  );
}
export function Dashboard(p: Props) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [bookingOpen, setBookingOpen] = useState(false),
    [selected, setSelected] = useState<Appointment | null>(null),
    [mobile, setMobile] = useState(false),
    [saving, setSaving] = useState(false);
  const rows = filterBookings(p.bookings, p.day, p.q);
  const reminderRows = p.bookings.filter(
    (b) => b.booking_date === p.day && !["Cancelled", "Completed"].includes(b.status),
  );
  const title =
    p.tab === "overview"
      ? "Overview"
      : (navigation.find((n) => n.id === p.tab)?.label ??
        (p.tab === "team" ? "Your team" : "Business settings"));
  const changeDay = (delta: number) => {
    const date = new Date(`${p.day}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + delta);
    p.onSearch({ day: date.toISOString().slice(0, 10) });
  };
  async function submitBooking(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const raw = Object.fromEntries(form.entries());
    const parsed = bookingSchema.safeParse({
      ...raw,
      duration_minutes: Number(raw["duration_minutes"]),
      status: "Confirmed",
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your booking details.");
      return;
    }
    setSaving(true);
    try {
      await p.onBook(parsed.data);
      setBookingOpen(false);
      toast.success(
        p.demo
          ? "Demo appointment added. Nothing was sent."
          : "Appointment saved. Use WhatsApp or email when you’re ready.",
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button
            className="mobile-close icon-button"
            onClick={() => setMobile(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>
        <button className="business-switch" onClick={() => p.onSearch({ tab: "settings" })}>
          <span className="business-avatar">{p.profile.business_name.slice(0, 1)}</span>
          <span>
            <strong>{p.profile.business_name}</strong>
            <small>{p.demo ? "Demo workspace" : "Your workspace"}</small>
          </span>
          <ChevronDown size={15} />
        </button>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {navigation.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${p.tab === n.id ? "active" : ""}`}
              onClick={() => {
                p.onSearch({ tab: n.id });
                setMobile(false);
              }}
            >
              <n.icon size={19} />
              <span>{n.label}</span>
              {n.id === "whatsapp" && p.demo && <span className="nav-count">3</span>}
            </button>
          ))}
        </nav>
        <div className="nav-label manage-label">MANAGE</div>
        <nav>
          <button
            className={`nav-item ${p.tab === "team" ? "active" : ""}`}
            onClick={() => p.onSearch({ tab: "team" })}
          >
            <Users size={19} />
            Team members
          </button>
          <button
            className={`nav-item ${p.tab === "settings" ? "active" : ""}`}
            onClick={() => p.onSearch({ tab: "settings" })}
          >
            <Settings2 size={19} />
            Settings
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="trial-card">
            <span className="trial-icon">
              <Sparkles size={18} />
            </span>
            <strong>
              A little less admin.
              <br />A lot more care.
            </strong>
            <p>Bookings, conversations and your team. All in one place.</p>
            {p.demo ? (
              <Link to="/auth" className="trial-button">
                Create your workspace <ArrowUpRight size={16} />
              </Link>
            ) : (
              <button className="trial-button" onClick={() => p.onSearch({ tab: "whatsapp" })}>
                Messaging options <ArrowUpRight size={16} />
              </button>
            )}
          </div>
          <button
            className="nav-item"
            onClick={() =>
              toast.info(
                "Open Reminders to prepare a WhatsApp or email message. You always review and send it yourself.",
              )
            }
          >
            <CircleHelp size={18} />
            Help & getting started <ArrowUpRight size={14} />
          </button>
          <div className="owner">
            <span className="owner-avatar">{p.profile.display_name.slice(0, 1) || "E"}</span>
            <span>
              <strong>{p.profile.display_name || "Business owner"}</strong>
              <small>{p.demo ? "Workspace preview" : "Business owner"}</small>
            </span>
            {p.demo ? (
              <Link to="/auth" aria-label="Sign in">
                <ArrowUpRight size={18} />
              </Link>
            ) : (
              <button className="icon-button" aria-label="Sign out" onClick={p.onSignOut}>
                <ArrowUpRight size={18} />
              </button>
            )}
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div>
            <button
              className="mobile-toggle icon-button"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={20} />
            </button>
            <span className="breadcrumb">
              Workspace <ChevronRight size={14} /> <strong>{title}</strong>
            </span>
          </div>
          <div className="topbar-actions">
            <span className="connection-label">
              <span className="status-dot" />
              {p.demo ? "Demo preview" : "Manual messaging"}
            </span>
            <button
              className="notification icon-button"
              aria-label="Notifications"
              onClick={() =>
                toast.info(
                  "Manual WhatsApp and email opens are not tracked. No automatic reminders are sent.",
                )
              }
            >
              <Bell size={19} />
              <span />
            </button>
            <span className="top-avatar">{p.profile.display_name.slice(0, 1) || "E"}</span>
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">YOUR BUSINESS, AT A GLANCE</div>
              <h1>
                {p.tab === "overview"
                  ? `Good morning, ${p.profile.display_name.split(" ")[0] || "there"} ☀`
                  : title}
              </h1>
              <p>
                {p.tab === "overview"
                  ? "Let’s make today a little more effortless."
                  : "A little less admin. More time for your clients."}
              </p>
            </div>
            <button
              className="primary-button"
              disabled={!ready}
              onClick={() => setBookingOpen(true)}
            >
              <Plus size={18} />
              New appointment
            </button>
          </div>
          {p.demo && (
            <div className="demo-notice">
              <Sparkles size={15} /> You’re exploring a sample workspace.{" "}
              <Link to="/auth">
                Set up your business <ArrowUpRight size={13} />
              </Link>
            </div>
          )}
          {(p.tab === "overview" || p.tab === "appointments") && (
            <>
              {p.tab === "overview" && (
                <>
                  <section className="welcome-banner">
                    <div className="banner-text">
                      <span className="banner-kicker">
                        <MessageCircle size={15} /> MADE FOR REAL CONNECTIONS
                      </span>
                      <h2>
                        Your appointments.
                        <br />
                        One conversation away.
                      </h2>
                      <p>Give your clients a warm welcome, before they even walk in.</p>
                      <button onClick={() => p.onSearch({ tab: "whatsapp" })}>
                        Explore messaging tools <ArrowUpRight size={16} />
                      </button>
                    </div>
                    <div className="banner-art" aria-hidden="true">
                      <div className="art-circle circle-one" />
                      <div className="art-circle circle-two" />
                      <div className="floating-spark">
                        <Sparkles size={24} />
                      </div>
                      <div className="chat-card">
                        <span className="chat-logo">
                          <MessageCircle size={20} />
                        </span>
                        <div>
                          <strong>Appointment confirmed</strong>
                          <p>We look forward to seeing you, Amira!</p>
                          <small>
                            Today, 10:30 AM <CheckCheck size={12} />
                          </small>
                        </div>
                        <span className="chat-check">
                          <Check size={13} />
                        </span>
                      </div>
                      <div className="mini-calendar">
                        <CalendarDays size={21} />
                        <span>
                          Saturday, 19 Dec<strong>10:30 AM</strong>
                        </span>
                        <span className="calendar-tick">
                          <Check size={15} />
                        </span>
                      </div>
                    </div>
                  </section>
                  <section className="stats-grid">
                    {[
                      {
                        label: "Today’s appointments",
                        value: rows.length.toString(),
                        note: p.demo ? "6 more than yesterday" : "For the selected day",
                        icon: CalendarDays,
                        tone: "mint",
                      },
                      {
                        label: "Confirmed bookings",
                        value: rows.filter((b) => b.status === "Confirmed").length.toString(),
                        note: "Ready to welcome",
                        icon: CheckCheck,
                        tone: "blue",
                      },
                      {
                        label: "Prepared messages",
                        value: p.demo ? "48" : "—",
                        note: p.demo ? "Sample conversations" : "WhatsApp & email, opened by you",
                        icon: MessageCircle,
                        tone: "mint",
                      },
                      {
                        label: "No-show rate",
                        value: p.demo ? "2.4%" : "—",
                        note: p.demo ? "↓ 1.8% this month" : "No attendance data yet",
                        icon: Users,
                        tone: "lavender",
                      },
                    ].map((s) => (
                      <article className="stat-card" key={s.label}>
                        <div>
                          <span>{s.label}</span>
                          <span className={`stat-icon ${s.tone}`}>
                            <s.icon size={19} />
                          </span>
                        </div>
                        <strong>{s.value}</strong>
                        <small>
                          <ArrowUpRight size={13} />
                          {s.note}
                        </small>
                      </article>
                    ))}
                  </section>
                </>
              )}
              {p.bookingProvider}
              <div className={p.tab === "overview" ? "dashboard-grid" : ""}>
                <section className="appointments-panel panel">
                  <div className="panel-title">
                    <h2>
                      {p.tab === "overview" ? "Today’s appointments" : "Appointments"}
                      <span className="count-chip">{rows.length}</span>
                    </h2>
                    <button
                      className="text-button"
                      onClick={() =>
                        p.onSearch({ tab: p.tab === "overview" ? "appointments" : "overview" })
                      }
                    >
                      {p.tab === "overview" ? "View all" : "Overview"} <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <div className="table-toolbar">
                    <div className="date-control">
                      <button aria-label="Previous day" onClick={() => changeDay(-1)}>
                        <ChevronLeft size={15} />
                      </button>
                      <CalendarDays size={15} />
                      <input
                        aria-label="Appointment date"
                        type="date"
                        value={p.day}
                        onChange={(e) => p.onSearch({ day: e.target.value })}
                      />
                      <button aria-label="Next day" onClick={() => changeDay(1)}>
                        <ChevronRight size={15} />
                      </button>
                    </div>
                    <label className="search-box">
                      <Search size={15} />
                      <input
                        placeholder="Search appointments"
                        aria-label="Search appointments"
                        value={p.q}
                        onChange={(e) => p.onSearch({ q: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>CLIENT</th>
                          <th>SERVICE & STAFF</th>
                          <th>TIME</th>
                          <th>STATUS</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((b, i) => (
                          <tr key={b.id}>
                            <td>
                              <button className="client-cell" onClick={() => setSelected(b)}>
                                <span className={`client-avatar avatar-${i % 4}`}>
                                  {b.client_name
                                    .split(" ")
                                    .map((s) => s[0])
                                    .slice(0, 2)
                                    .join("")}
                                </span>
                                <span>
                                  <strong>{b.client_name}</strong>
                                  <small>{p.demo ? "Sample client" : b.phone}</small>
                                </span>
                              </button>
                            </td>
                            <td>
                              <strong className="service-name">{b.service}</strong>
                              <small>{b.staff_name}</small>
                            </td>
                            <td>
                              <strong className="time-name">{b.booking_time.slice(0, 5)}</strong>
                              <small>{b.duration_minutes} min</small>
                            </td>
                            <td>
                              <span className={`status-badge ${b.status.toLowerCase()}`}>
                                <span />
                                {b.status}
                              </span>
                            </td>
                            <td>
                              <div className="row-actions">
                                <MessagingActions booking={b} business={p.profile} compact />
                                <button
                                  className="icon-button"
                                  aria-label={`View ${b.client_name} appointment`}
                                  onClick={() => setSelected(b)}
                                >
                                  <MoreHorizontal size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {rows.length === 0 && (
                      <div className="empty-state">
                        <CalendarDays size={30} />
                        <h3>No appointments found</h3>
                        <p>Choose another date or add your first appointment.</p>
                      </div>
                    )}
                  </div>
                  <div className="table-footer">
                    <span>Showing {rows.length} appointments</span>
                    <span>
                      <Clock3 size={13} />
                      {p.profile.timezone}
                    </span>
                  </div>
                </section>
                {p.tab === "overview" && (
                  <div className="right-column">
                    <section className="panel activity-panel">
                      <div className="panel-title">
                        <h2>Recent activity</h2>
                        <span className="live-chip">{p.demo ? "SAMPLE" : "UPDATES"}</span>
                      </div>
                      {p.demo ? (
                        <div className="activity-list">
                          {[
                            {
                              icon: Check,
                              label: "Booking confirmed",
                              text: "Amira confirmed her appointment",
                              time: "2 minutes ago",
                              tone: "mint",
                            },
                            {
                              icon: Send,
                              label: "Reminder delivered",
                              text: "Sophie’s visit is coming up tomorrow",
                              time: "12 minutes ago",
                              tone: "blue",
                            },
                            {
                              icon: CalendarDays,
                              label: "New appointment",
                              text: "Layla booked Haircut & styling",
                              time: "25 minutes ago",
                              tone: "lavender",
                            },
                            {
                              icon: ArrowDownLeft,
                              label: "Payment received",
                              text: "Fatima · AED 250 via HesabPay",
                              time: "42 minutes ago",
                              tone: "sand",
                            },
                          ].map((a) => (
                            <div className="activity" key={a.label}>
                              <span className={`activity-icon ${a.tone}`}>
                                <a.icon size={15} />
                              </span>
                              <div>
                                <strong>{a.label}</strong>
                                <p>{a.text}</p>
                                <small>{a.time}</small>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="empty-state">
                          <p>
                            Manual WhatsApp and email activity is not tracked. Live delivery updates
                            will arrive with the WhatsApp API.
                          </p>
                        </div>
                      )}
                    </section>
                    <section className="reminder-card">
                      <span className="reminder-icon">
                        <Bell size={21} />
                      </span>
                      <h3>A gentle reminder goes a long way.</h3>
                      <p>
                        Help clients arrive on time with thoughtful WhatsApp or email reminders.
                      </p>
                      <button
                        className="text-button"
                        onClick={() => p.onSearch({ tab: "reminders" })}
                      >
                        Manage reminders <ArrowUpRight size={15} />
                      </button>
                    </section>
                  </div>
                )}
              </div>
              {p.tab === "overview" && (
                <section className="bottom-strip">
                  <span className="bottom-strip-icon">
                    <MessageCircle size={22} />
                  </span>
                  <div>
                    <strong>Less chasing. More showing up.</strong>
                    <p>Use one-click WhatsApp and email while the Business API is on hold.</p>
                  </div>
                  <button
                    className="secondary-button"
                    onClick={() => p.onSearch({ tab: "whatsapp" })}
                  >
                    Open messaging tools <ArrowUpRight size={15} />
                  </button>
                </section>
              )}
            </>
          )}
          {p.tab === "whatsapp" && (
            <section className="panel setup-panel">
              <span className="large-icon">
                <MessageCircle size={30} />
              </span>
              <span className="eyebrow">TEMPORARY WHATSAPP ALTERNATIVE</span>
              <h2>WhatsApp + email, without the API.</h2>
              <p>
                Prepare a personal reminder from any appointment. WhatsApp or your email app opens
                with the message ready for you to review and send.
              </p>
              <div className="setup-steps">
                <div>
                  <span>1</span>
                  <strong>Choose an appointment</strong>
                  <p>
                    Use the WhatsApp or email action beside a client, or open the Reminders queue.
                  </p>
                </div>
                <div>
                  <span>2</span>
                  <strong>Review the prepared message</strong>
                  <p>
                    The client, service, date, time, staff member and business name are filled in.
                  </p>
                </div>
                <div>
                  <span>3</span>
                  <strong>You press send</strong>
                  <p>Nothing is automatic, and Mawidi does not mark a message as delivered.</p>
                </div>
              </div>
              <div className="setup-warning">
                Temporary alternative · WhatsApp Business API is not connected. No messages are
                received, scheduled, sent or tracked by Mawidi. These actions can be replaced by the
                API later.
              </div>
              <button className="primary-button" onClick={() => p.onSearch({ tab: "reminders" })}>
                Open reminder queue <ArrowUpRight size={16} />
              </button>
            </section>
          )}
          {p.tab === "reminders" && (
            <section className="panel setup-panel reminders-panel">
              <span className="large-icon">
                <Bell size={30} />
              </span>
              <span className="eyebrow">WHATSAPP + EMAIL · MANUAL SENDING</span>
              <h2>Thoughtful reminders, ready when you are.</h2>
              <p>
                Choose a client, review the prepared message in WhatsApp or your email app, then
                send it yourself. Calendar invites are included too.
              </p>
              <div className="reminder-date date-control">
                <button aria-label="Previous reminder day" onClick={() => changeDay(-1)}>
                  <ChevronLeft size={15} />
                </button>
                <CalendarDays size={15} />
                <input
                  aria-label="Reminder date"
                  type="date"
                  value={p.day}
                  onChange={(e) => p.onSearch({ day: e.target.value })}
                />
                <button aria-label="Next reminder day" onClick={() => changeDay(1)}>
                  <ChevronRight size={15} />
                </button>
              </div>
              <div className="reminder-list">
                {reminderRows.map((b) => (
                  <article key={b.id}>
                    <div className="reminder-client">
                      <span className="client-avatar avatar-0">{b.client_name.slice(0, 1)}</span>
                      <div>
                        <strong>{b.client_name}</strong>
                        <p>
                          {b.service} · {b.staff_name}
                        </p>
                      </div>
                      <span className="reminder-time">{b.booking_time.slice(0, 5)}</span>
                    </div>
                    <MessagingActions booking={b} business={p.profile} />
                  </article>
                ))}
                {reminderRows.length === 0 && (
                  <div className="empty-state">
                    <Bell size={28} />
                    <h3>No reminders to prepare</h3>
                    <p>Choose another date or add an appointment for this day.</p>
                  </div>
                )}
              </div>
              <div className="setup-warning">
                Temporary workflow · Opening WhatsApp or email does not mean a message was sent.
                Automatic reminders remain off until the WhatsApp API is connected.
              </div>
            </section>
          )}
          {p.tab === "payments" && (
            <section className="panel setup-panel">
              <span className="large-icon">
                <CreditCard size={30} />
              </span>
              <span className="eyebrow">YOUR PREFERRED PAYMENT PARTNER</span>
              <h2>Payments with HesabPay.</h2>
              <p>
                Keep bookings and payments together. Your HesabPay account is noted; merchant
                payment access is the next step.
              </p>
              <div className="payment-status">
                <strong>HesabPay</strong>
                <span className="status-badge pending">Awaiting merchant setup</span>
                <p>
                  No checkout or payment collection is active. We need your merchant API access or
                  an approved payment link, and confirmation of your selling country and supported
                  currencies.
                </p>
                <a
                  className="text-button"
                  href="https://docs.hesab.com/introduction/overview/"
                  target="_blank"
                  rel="noreferrer"
                >
                  HesabPay merchant documentation <ArrowUpRight size={16} />
                </a>
              </div>
            </section>
          )}
          {p.tab === "clients" && (
            <section className="panel">
              <div className="panel-title">
                <h2>Client directory</h2>
                <span className="count-chip">{new Set(p.bookings.map((b) => b.phone)).size}</span>
              </div>
              <div className="client-directory">
                {p.bookings
                  .filter((b, i, all) => all.findIndex((x) => x.phone === b.phone) === i)
                  .map((b) => (
                    <div key={b.phone}>
                      <span className="client-avatar avatar-0">{b.client_name.slice(0, 1)}</span>
                      <strong>{b.client_name}</strong>
                      <span>{b.phone}</span>
                      <span>{b.service}</span>
                    </div>
                  ))}
              </div>
              {p.bookings.length === 0 && (
                <div className="empty-state">
                  <Users size={30} />
                  <p>Clients appear when you add appointments.</p>
                </div>
              )}
              <div className="table-footer">Clients with appointments on the selected date.</div>
            </section>
          )}
          {p.tab === "team" && (
            <section className="panel settings-panel">
              <h2>The people behind the care.</h2>
              <p>Manage your team’s names and specialties.</p>
              <div className="team-grid">
                {p.staff.map((s) => (
                  <article key={s.id}>
                    <span className="owner-avatar">{s.name.slice(0, 1)}</span>
                    <h3>{s.name}</h3>
                    <p>{s.specialty}</p>
                  </article>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const d = new FormData(f);
                  try {
                    await p.onStaff({
                      name: String(d.get("name")),
                      specialty: String(d.get("specialty")),
                    });
                    f.reset();
                    toast.success(p.demo ? "Demo team member added" : "Team member saved");
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Could not save.");
                  }
                }}
              >
                <h3>Add a team member</h3>
                <div className="form-grid">
                  <label>
                    Name
                    <input name="name" required minLength={2} placeholder="Team member’s name" />
                  </label>
                  <label>
                    Specialty
                    <input
                      name="specialty"
                      required
                      minLength={2}
                      placeholder="Hair stylist, dermatologist…"
                    />
                  </label>
                </div>
                <button className="primary-button" type="submit">
                  <Plus size={16} />
                  Add team member
                </button>
              </form>
            </section>
          )}
          {p.tab === "settings" && (
            <section className="panel settings-panel">
              <h2>Make yourself at home.</h2>
              <p>Your business details and regional preferences.</p>
              <form
                key={p.profile.business_name}
                onSubmit={async (e) => {
                  e.preventDefault();
                  const d = new FormData(e.currentTarget);
                  try {
                    await p.onProfile({
                      business_name: String(d.get("business_name")),
                      display_name: String(d.get("display_name")),
                      timezone: String(d.get("timezone")),
                      currency: String(d.get("currency")),
                      business_type: String(d.get("business_type")),
                    });
                    toast.success(p.demo ? "Demo settings updated" : "Business profile saved");
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Could not save.");
                  }
                }}
              >
                <div className="form-grid">
                  <label>
                    Business name
                    <input
                      name="business_name"
                      defaultValue={p.profile.business_name}
                      required
                      minLength={2}
                    />
                  </label>
                  <label>
                    Your name
                    <input
                      name="display_name"
                      defaultValue={p.profile.display_name}
                      required
                      minLength={2}
                    />
                  </label>
                  <label>
                    Business type
                    <Choice
                      name="business_type"
                      value={p.profile.business_type}
                      options={["salon", "clinic"]}
                    />
                  </label>
                  <label>
                    Currency
                    <Choice
                      name="currency"
                      value={p.profile.currency}
                      options={["AED", "GBP", "EUR", "SAR", "QAR", "KWD"]}
                    />
                  </label>
                  <label>
                    Timezone
                    <Choice
                      name="timezone"
                      value={p.profile.timezone}
                      options={[
                        "Asia/Dubai",
                        "Asia/Riyadh",
                        "Asia/Qatar",
                        "Europe/London",
                        "Europe/Paris",
                        "Europe/Berlin",
                      ]}
                    />
                  </label>
                </div>
                <button className="primary-button" type="submit">
                  Save business details
                </button>
              </form>
              <div className="setup-warning">
                Only the business owner can access this workspace. Separate staff sign-in and
                permissions are not enabled.
              </div>
            </section>
          )}
          <footer className="page-footer">
            <span>Made for a more personal kind of business.</span>
            <span>
              Gulf · United Kingdom · Europe <span className="footer-heart">♡</span>
            </span>
          </footer>
        </main>
      </div>
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent>
          <DialogTitle>New appointment</DialogTitle>
          <DialogDescription>
            {p.demo
              ? "Try a sample booking. Changes last for this preview session."
              : "Add a booking and an optional client email. No message is sent automatically."}
          </DialogDescription>
          <form onSubmit={submitBooking}>
            <div className="form-grid">
              <label>
                Client name
                <input name="client_name" required minLength={2} placeholder="e.g. Amira Hassan" />
              </label>
              <label>
                Phone number
                <input name="phone" required placeholder="+971501234567" />
              </label>
              <label>
                Client email (optional)
                <input name="client_email" type="email" placeholder="client@example.com" />
              </label>
              <label>
                Service
                <input name="service" required placeholder="e.g. Skin consultation" />
              </label>
              <label>
                Staff member
                <input
                  name="staff_name"
                  required
                  list="staff-list"
                  placeholder="Choose or enter a name"
                />
                <datalist id="staff-list">
                  {p.staff.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
              </label>
              <label>
                Date
                <input type="date" name="booking_date" defaultValue={p.day} required />
              </label>
              <label>
                Time
                <input type="time" name="booking_time" defaultValue="12:00" required />
              </label>
              <label>
                Duration (minutes)
                <input
                  type="number"
                  name="duration_minutes"
                  defaultValue={30}
                  min={5}
                  max={240}
                  required
                />
              </label>
            </div>
            <button type="submit" className="primary-button form-submit" disabled={saving}>
              {saving ? "Saving…" : "Save appointment"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!selected}
        onOpenChange={(o) => {
          if (!o) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogTitle>{selected?.client_name}</DialogTitle>
          <DialogDescription>Appointment details</DialogDescription>
          {selected && (
            <>
              <div className="detail-grid">
                <span>
                  Service<strong>{selected.service}</strong>
                </span>
                <span>
                  Staff<strong>{selected.staff_name}</strong>
                </span>
                <span>
                  Date<strong>{selected.booking_date}</strong>
                </span>
                <span>
                  Time
                  <strong>
                    {selected.booking_time.slice(0, 5)} · {selected.duration_minutes} min
                  </strong>
                </span>
                <span>
                  Phone<strong>{selected.phone}</strong>
                </span>
                <span>
                  Email<strong>{selected.client_email || "Not provided"}</strong>
                </span>
                <span>
                  Status<strong>{selected.status}</strong>
                </span>
              </div>
              <MessagingActions booking={selected} business={p.profile} />
              <div className="detail-actions">
                <button
                  className="primary-button"
                  onClick={() => {
                    p.onStatus(selected.id, "Completed");
                    setSelected(null);
                  }}
                >
                  Mark completed
                </button>
                <button
                  className="secondary-button"
                  onClick={() => {
                    p.onStatus(selected.id, "Cancelled");
                    setSelected(null);
                  }}
                >
                  Cancel appointment
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
function Choice({ name, value, options }: { name: string; value: string; options: string[] }) {
  return (
    <Select name={name} defaultValue={value}>
      <SelectTrigger aria-label={name.replaceAll("_", " ")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem value={o} key={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
