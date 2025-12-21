import React, { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate, Link } from "react-router-dom";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!email) {
      setMessage({ type: "danger", text: "Please enter your email address" });
      return;
    }

    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, email);
      setMessage({
        type: "success",
        text: "Password reset email sent. Please check your inbox.",
      });

      setTimeout(() => navigate("/login"), 2500);
    } catch (error) {
      const friendly =
        {
          "auth/user-not-found": "No account found with this email",
          "auth/invalid-email": "Invalid email address",
        }[error.code] || "Failed to send reset email. Try again.";

      setMessage({ type: "danger", text: friendly });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-left d-none d-lg-flex">
        <div className="login-left-inner">
          <div className="login-badge">Bringing Together</div>
          <h1 className="login-hero-title">Forgot your password</h1>
          <p className="login-hero-sub">
            It happens. We will help you get back into your account safely.
          </p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card shadow-sm">
          <div className="text-center mb-3">
            <img
              src="/images/bringing_together_logo_transparent.png"
              alt="Logo"
              className="login-logo"
            />
            <div className="fw-semibold fs-4 mb-1">Reset password</div>
            <div className="text-muted small">
              Enter your email to receive reset instructions
            </div>
          </div>

          {message && (
            <div className={`alert alert-${message.type} py-2 small`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="form-label small text-muted">Email address</label>
              <input
                type="email"
                className="form-control form-control-lg"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-dark btn-lg w-100"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>

          <div className="text-center small text-muted mt-3">
            Remembered your password{" "}
            <Link to="/login" className="text-decoration-none">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
