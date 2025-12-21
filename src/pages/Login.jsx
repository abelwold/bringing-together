import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      setLoading(true);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setUser(userCredential.user);
      navigate("/");
    } catch (error) {
      setErrorMsg(error?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-left d-none d-lg-flex">
        <div className="login-left-inner">
          <div className="login-badge">Bringing Together</div>
          <h1 className="login-hero-title">Family dashboard, organized.</h1>
          <p className="login-hero-sub">
            Travel history, pictures, documents, income tracking, residence timeline.
            All in one place.
          </p>
          <div className="login-hero-foot text-muted small">
            Secure login powered by Firebase
          </div>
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
            <div className="fw-semibold fs-4 mb-1">Welcome back</div>
            <div className="text-muted small">Sign in to continue</div>
          </div>

          {errorMsg ? (
            <div className="alert alert-danger py-2 small mb-3">
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small text-muted">Email</label>
              <input
                type="email"
                className="form-control form-control-lg"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="mb-2">
              <label className="form-label small text-muted">Password</label>
              <div className="input-group input-group-lg">
                <input
                  type={showPass ? "text" : "password"}
                  className="form-control"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3 mt-2">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="remember" />
                <label className="form-check-label small" htmlFor="remember">
                  Remember me
                </label>
              </div>

              <Link to="/forgot-password" className="small text-decoration-none">
                Forgot password
              </Link>
            </div>

            <button
              type="submit"
              className="btn btn-dark btn-lg w-100"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>

            <div className="text-center my-3 text-muted small">
              New here
            </div>

            <Link to="/signup" className="btn btn-outline-dark btn-lg w-100">
              Create account
            </Link>
          </form>

          <div className="text-center text-muted small mt-3">
            By continuing, you agree to basic account security rules.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
