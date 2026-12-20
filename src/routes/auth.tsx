import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { phoneSignInSchema, smsCodeSchema, signupMessage } from "@/lib/sign-in";
import { Brand } from "@/components/booking/dashboard";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Create your workspace · Mawidi" },
      {
        name: "description",
        content: "Sign in securely to manage your clinic or salon with Mawidi.",
      },
      { property: "og:title", content: "Welcome to Mawidi" },
      { property: "og:description", content: "Your appointments, clients and team in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Auth,
});
function Auth() {
  const navigate = Route.useNavigate();
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [createAccount, setCreateAccount] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [sentPhone, setSentPhone] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [hydrated, setHydrated] = useState(false);
  async function submit() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (method === "email") {
        if (createAccount) {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: window.location.origin },
          });
          if (error) throw error;
          setMessage(signupMessage(Boolean(data.session)));
          if (data.session) await navigate({ to: "/workspace" });
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw error;
          await navigate({ to: "/workspace" });
        }
      } else if (sentPhone) {
        const token = smsCodeSchema.parse(code);
        const { error } = await supabase.auth.verifyOtp({ phone: sentPhone, token, type: "sms" });
        if (error) throw error;
        await navigate({ to: "/workspace" });
      } else {
        const number = phoneSignInSchema.parse(phone);
        const { error } = await supabase.auth.signInWithOtp({ phone: number });
        if (error) throw error;
        setSentPhone(number);
        setMessage("Code sent. Check your SMS messages.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in could not be completed.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    setHydrated(true);
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/workspace" });
    });
  }, [navigate]);
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Brand />
        <span className="eyebrow">LESS ADMIN. MORE CARE.</span>
        <h1>
          Your next chapter
          <br />
          starts here.
        </h1>
        <p>
          A personal workspace for your business.
          <br />
          Bookings, clients and your team — together.
        </p>
        <div className="auth-methods" aria-label="Sign-in method">
          <button
            type="button"
            aria-pressed={method === "email"}
            disabled={busy}
            onClick={() => {
              setMethod("email");
              setError("");
              setMessage("");
            }}
          >
            Email
          </button>
          <button
            type="button"
            aria-pressed={method === "phone"}
            disabled={busy}
            onClick={() => {
              setMethod("phone");
              setError("");
              setMessage("");
            }}
          >
            Phone SMS
          </button>
        </div>
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {method === "email" ? (
            <>
              <label>
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  autoComplete={createAccount ? "new-password" : "current-password"}
                  minLength={createAccount ? 8 : undefined}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                />
              </label>
            </>
          ) : (
            <>
              <label>
                Phone number
                <input
                  type="tel"
                  autoComplete="tel"
                  placeholder="+971501234567"
                  required
                  value={sentPhone || phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={busy || Boolean(sentPhone)}
                />
              </label>
              {sentPhone && (
                <label>
                  SMS code
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    disabled={busy}
                  />
                </label>
              )}
              <small>
                Use your country code. SMS sign-in requires the business owner to activate Phone in
                sign-in settings.
              </small>
            </>
          )}
          <button className="primary-button" type="submit" disabled={busy || !hydrated}>
            {busy
              ? "Please wait…"
              : method === "email"
                ? createAccount
                  ? "Create account"
                  : "Sign in with email"
                : sentPhone
                  ? "Verify SMS code"
                  : "Send SMS code"}
          </button>
        </form>
        {method === "email" ? (
          <div className="auth-links">
            <button
              type="button"
              className="text-button"
              disabled={busy}
              onClick={() => {
                setCreateAccount(!createAccount);
                setError("");
                setMessage("");
              }}
            >
              {createAccount ? "Already have an account? Sign in" : "New here? Create an account"}
            </button>
            <Link to="/forgot-password" className="text-button">
              Forgot password?
            </Link>
          </div>
        ) : (
          sentPhone && (
            <button
              className="text-button"
              disabled={busy}
              onClick={() => {
                setSentPhone("");
                setCode("");
                setMessage("");
              }}
            >
              Use another number or resend code
            </button>
          )
        )}
        <div className="auth-divider">or</div>
        <button
          className="google-button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError("");
            try {
              const result = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin + "/auth",
              });
              if (result.error) throw result.error;
              if (!result.redirected) await navigate({ to: "/workspace" });
            } catch (e) {
              setError(e instanceof Error ? e.message : "Sign-in could not be completed.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          {busy ? "Connecting…" : "Continue with Google"}
        </button>
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
        <small>Secure sign-in. Your business data stays in your own workspace.</small>
        <Link to="/" className="text-button">
          ← Explore the demo instead
        </Link>
      </div>
      <span className="auth-footer">
        For clinics and salons. For a more personal kind of business.
      </span>
    </div>
  );
}
