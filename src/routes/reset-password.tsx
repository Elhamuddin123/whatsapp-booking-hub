import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password · Mawidi" },
      {
        name: "description",
        content: "Set a new password using your secure Mawidi recovery link.",
      },
      { property: "og:title", content: "Choose a new password · Mawidi" },
      { property: "og:description", content: "Secure account recovery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    // This listener only tracks recovery readiness; identity/cache transitions stay in the root.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "PASSWORD_RECOVERY" || (event === "INITIAL_SESSION" && recovery)))
        setValid(true);
    });
    if (recovery)
      void supabase.auth.getSession().then(({ data }) => {
        if (data.session) setValid(true);
      });
    return () => data.subscription.unsubscribe();
  }, []);
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Choose a new password</h1>
        {done ? (
          <p role="status">Your password has been updated. You can now sign in.</p>
        ) : valid ? (
          <form
            className="auth-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              if (password !== confirm) {
                setError("Passwords must match.");
                return;
              }
              setBusy(true);
              try {
                const { error } = await supabase.auth.updateUser({ password });
                if (error) throw error;
                await supabase.auth.signOut();
                setDone(true);
              } catch (e) {
                setError(e instanceof Error ? e.message : "Could not update your password.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              New password
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <label>
              Confirm new password
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </label>
            <button className="primary-button" disabled={busy}>
              {busy ? "Saving…" : "Save new password"}
            </button>
          </form>
        ) : (
          <p>Open the recovery link from your email. If it has expired, request a new link.</p>
        )}
        {error && <p role="alert">{error}</p>}
        <Link to="/forgot-password" className="text-button">
          Request a new reset link
        </Link>
        <Link to="/auth" className="text-button">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
