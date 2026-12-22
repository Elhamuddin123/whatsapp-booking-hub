ALTER TABLE public.appointments
ADD COLUMN client_email text;

COMMENT ON COLUMN public.appointments.client_email IS 'Optional client email used for owner-initiated appointment messages.';