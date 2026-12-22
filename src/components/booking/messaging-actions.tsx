import { CalendarPlus, Mail, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import type { Appointment } from "@/lib/booking";
import {
  deliverCalendarInvite,
  emailMessageUrl,
  googleCalendarUrl,
  whatsappMessageUrl,
  type MessagingBusiness,
} from "@/lib/messaging";

type Props = {
  booking: Appointment;
  business: MessagingBusiness;
  compact?: boolean;
};

export function MessagingActions({ booking, business, compact = false }: Props) {
  const emailUrl = emailMessageUrl(booking, business);
  const whatsappUrl = whatsappMessageUrl(booking, business);

  function missingEmail() {
    toast.info("No client email is saved for this appointment.");
  }

  if (compact) {
    return (
      <div className="message-actions compact">
        <a
          className="icon-button whatsapp-action"
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`WhatsApp ${booking.client_name}`}
          onClick={() => toast.info("WhatsApp opened. Review the message, then tap Send.")}
        >
          <MessageCircle size={16} />
        </a>
        {emailUrl ? (
          <a
            className="icon-button"
            href={emailUrl}
            aria-label={`Email ${booking.client_name}`}
            onClick={() => toast.info("Your email app opened. Review the message before sending.")}
          >
            <Mail size={16} />
          </a>
        ) : (
          <button
            className="icon-button"
            aria-label={`Email ${booking.client_name}`}
            onClick={missingEmail}
          >
            <Mail size={16} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="message-actions">
      <a
        className="secondary-button whatsapp-action"
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        onClick={() => toast.info("WhatsApp opened. Review the message, then tap Send.")}
      >
        <MessageCircle size={16} /> WhatsApp reminder
      </a>
      {emailUrl ? (
        <a
          className="secondary-button"
          href={emailUrl}
          onClick={() => toast.info("Your email app opened. Review the message before sending.")}
        >
          <Mail size={16} /> Email reminder
        </a>
      ) : (
        <button className="secondary-button" onClick={missingEmail}>
          <Mail size={16} /> Email reminder
        </button>
      )}
      <a
        className="text-button"
        href={googleCalendarUrl(booking, business)}
        target="_blank"
        rel="noreferrer"
      >
        <CalendarPlus size={15} /> Google Calendar
      </a>
      <button
        className="text-button"
        onClick={() => {
          void deliverCalendarInvite(booking, business)
            .then(() => toast.success("Calendar invite ready. Open it to add the appointment."))
            .catch(() => toast.error("Could not prepare the calendar invite."));
        }}
      >
        <CalendarPlus size={15} /> Calendar file
      </button>
    </div>
  );
}
