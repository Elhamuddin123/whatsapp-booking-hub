import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password · Mawidi" },
      {
        name: "description",
        content: "Request a secure password reset link for your Mawidi account.",
      },
      { property: "og:title", content: "Reset your password · Mawidi" },
      { property: "og:description", content: "Recover access to your business workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ForgotPassword,
});
function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Forgot password?</h1>
        <p>We’ll email you a secure reset link.</p>
        <form
          className="auth-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            setMessage("");
            try {
              const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + "/reset-password",
              });
              if (error) throw error;
              setMessage("If an account exists for this email, a reset link is on its way.");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Could not send the reset link.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Email address
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <button className="primary-button" disabled={busy}>
            {busy ? "Sending…" : "Send reset link"}
          </button>
        </form>
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
        <Link to="/auth" className="text-button">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
