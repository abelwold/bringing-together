import {googleLogin} from "../profile";
import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { browserLocalPersistence, browserSessionPersistence, setPersistence, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e,google=false) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg("");

    try {
      setLoading(true);
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      if(google){
        await googleLogin();
        navigate("/",{replace:true});
        return;
      }
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      setUser(userCredential.user);
      navigate("/",{replace:true});
    } catch (error) {
      const messages = {
        "auth/popup-closed-by-user":"Google sign-in was canceled.",
        "auth/popup-blocked":"Allow pop-ups to sign in with Google.",
        "auth/network-request-failed": "Check your internet connection and try again.",
        "auth/too-many-requests": "Too many attempts. Please wait a few minutes before trying again.",
        "auth/invalid-credential": "Check your email and password or reset your password below.",
      };
      setErrorMsg(messages[error.code] || "We couldn't sign you in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-left d-none d-lg-flex">
        <div className="login-left-inner">
          <div className="login-badge">Bringing Together</div>
          <h1 className="login-hero-title">Your family, in one place.</h1>
          <p className="login-hero-sub">
            Revisit past trips, browse family photos and keep important documents close at hand.
          </p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card shadow-sm">
          <div className="text-center mb-3">
            <img
              src="/images/bringing_together_logo_transparent.png"
              alt="Bringing Together"
              className="login-logo"
            />
            <h2 className="fw-semibold fs-4 mb-1">Welcome back</h2>
            <div className="text-muted small">Sign in to continue</div>
          </div>

          {errorMsg ? (
            <div role="alert" className="alert alert-danger py-2 small mb-3">
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label small text-muted">Email</label>
              <input
                id="email" type="email"
                className="form-control form-control-lg"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="mb-2">
              <label htmlFor="password" className="form-label small text-muted">Password</label>
              <div className="input-group input-group-lg">
                <input
                  id="password" type={showPass ? "text" : "password"}
                  className="form-control"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="d-flex justify-content-between flex-wrap gap-2 align-items-center mb-3 mt-2">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="remember" checked={remember} disabled={loading} onChange={(e) => setRemember(e.target.checked)} />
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

            <button type="button" className="btn btn-outline-dark w-100 mt-2" disabled={loading} onClick={e=>handleSubmit(e,true)}>Continue with Google</button>
            <p className="text-center mt-4 mb-0">
              New here? <Link to="/signup">Create an account</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
