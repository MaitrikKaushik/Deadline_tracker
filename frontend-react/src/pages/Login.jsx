import { useEffect, useRef, useState } from "react";
import "./Login.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function Login() {
  const [username, setUsername] = useState("");
  const usernameRef = useRef(username);
  const [loginError, setLoginError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Google initialises once. Keep the latest optional username available
  // to its callback without repeatedly reinitialising Google Identity Services.
  usernameRef.current = username;

  useEffect(() => {
    let interval;
    let cancelled = false;

    const initializeGoogle = () => {
      if (cancelled || !window.google?.accounts?.id) {
        return false;
      }

      const buttonContainer = document.getElementById("google-login-button");

      if (!buttonContainer) {
        return false;
      }

      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        use_fedcm_for_button: true,

        callback: async (response) => {
          setLoginError("");
          setIsAuthenticating(true);

          try {
            const result = await fetch(`${API_URL}/api/auth/google`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              credentials: "include",
              body: JSON.stringify({
                credential: response.credential,
                username: usernameRef.current.trim(),
              }),
            });

            const contentType = result.headers.get("content-type") || "";
            let data = {};

            if (contentType.includes("application/json")) {
              data = await result.json();
            } else {
              const text = await result.text();
              if (text) {
                throw new Error(`Unexpected server response (${result.status}).`);
              }
            }

            if (!result.ok) {
              throw new Error(
                data.message || `Google login failed (${result.status}).`
              );
            }

            // Preserve shared-cluster links and other URL parameters.
            window.location.href =
              window.location.pathname +
              window.location.search +
              window.location.hash;
          } catch (error) {
            console.error("Login error:", error);
            setLoginError(
              error.message || "Google sign-in failed. Please try again."
            );
            setIsAuthenticating(false);
          }
        },
      });

      buttonContainer.innerHTML = "";

      window.google.accounts.id.renderButton(buttonContainer, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: 300,
      });

      return true;
    };

    if (initializeGoogle()) {
      return () => {
        cancelled = true;
      };
    }

    interval = window.setInterval(() => {
      if (initializeGoogle()) {
        window.clearInterval(interval);
        interval = undefined;
      }
    }, 100);

    return () => {
      cancelled = true;
      if (interval) {
        window.clearInterval(interval);
      }
    };
  }, []);

  return (
    <main className="login-page">
      <section className="login-layout" aria-label="Deadline Tracker sign in">
        <div className="login-panel">
          <a className="login-brand" href="/" aria-label="Deadline Tracker home">
            <span className="login-brand-mark" aria-hidden="true">D</span>
            <span>DEADLINE TRACKER</span>
          </a>

          <div className="login-content">
            <p className="login-eyebrow">YOUR TIME. YOUR PRIORITIES.</p>
            <h1 className="login-subtitle">Welcome back.</h1>
            <p className="login-subtitle">
              Sign in to organise your deadlines and make every moment count.
            </p>

            <label className="login-field-label" htmlFor="preferred-username">
              What should we call you? <span>(optional)</span>
            </label>
            <input
              id="preferred-username"
              className="login-username"
              type="text"
              name="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter your preferred name"
              autoComplete="nickname"
              maxLength={40}
              disabled={isAuthenticating}
            />
            <p className="login-field-hint">
              Leave this blank to use the name from your Google account.
            </p>

            <div className="login-divider">
              <span>CONTINUE WITH</span>
            </div>

            <div className="login-google-wrap">
              <div
                id="google-login-button"
                className="google-login"
                aria-label="Continue with Google"
              />
            </div>

            {isAuthenticating && (
              <p className="login-status" role="status">
                Signing you in securely…
              </p>
            )}

            {loginError && (
              <p className="login-error" role="alert">
                {loginError}
              </p>
            )}

            <p className="login-privacy">
              By continuing, you agree to use Deadline Tracker responsibly.
            </p>
          </div>
        </div>

        <aside className="login-visual" aria-label="Make time for what matters">
          <div className="login-visual-pattern" aria-hidden="true" />

          <p className="login-visual-kicker">DEADLINE TRACKER</p>

          <div className="login-visual-copy">
            <h2>
              <span className="login-title-lead">Work with focus.</span>{" "}
              <span className="login-title-mid">Finish with</span>{" "}
              <span className="login-title-end">purpose.</span>
            </h2>
            <p className="login-visual-subtitle">
              Make room for the work that matters.
            </p>
          </div>

          <div className="login-time-art" aria-hidden="true">
            <div className="login-time-halo" />

            <div className="login-time-orbit login-time-orbit-one">
              <span className="login-orbit-x">
                <span className="login-orbit-y">
                  <span className="login-floating-dot login-floating-dot-one" />
                </span>
              </span>
            </div>
            <div className="login-time-orbit login-time-orbit-two">
              <span className="login-orbit-x">
                <span className="login-orbit-y">
                  <span className="login-floating-dot login-floating-dot-two" />
                </span>
              </span>
            </div>
            <div className="login-time-orbit login-time-orbit-three" />

            <div className="login-time-core">
              <span className="login-time-ticks" />
              <span className="login-time-hand login-time-hand-hour" />
              <span className="login-time-hand login-time-hand-minute" />
              <span className="login-time-pin" />
            </div>

            <span className="login-floating-label login-floating-label-one">FOCUS</span>
            <span className="login-floating-label login-floating-label-two">TIME</span>
          </div>

          <div className="login-visual-footer">
            <span>MAKE EVERY MOMENT COUNT</span>
            <span className="login-visual-line" />
          </div>
        </aside>
      </section>
    </main>
  );
}

export default Login;