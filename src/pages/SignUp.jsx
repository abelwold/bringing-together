import {googleLogin,saveProfile} from "../profile";
import React, { useState } from "react";
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";

function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();
  const auth = getAuth();

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!name.trim() || !email || !password || !confirm) {
      setMessage({ type: "danger", text: "Please fill in all fields" });
      return;
    }

    if (password !== confirm) {
      setMessage({ type: "danger", text: "Passwords do not match" });
      return;
    }

    if (password.length < 6) {
      setMessage({ type: "danger", text: "Password must be at least 6 characters" });
      return;
    }

    try {
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      try{
        await updateProfile(user,{displayName:name.trim()});
        await saveProfile(user);
      }catch{
        setMessage({type:"warning",text:"Your account was created. Complete your profile in Private space."});
        return;
      }
      try{
        await sendEmailVerification(user);
        setMessage({type:"success",text:"Account created. Verification email sent."});
      }catch{
        setMessage({type:"warning",text:"Account created. Resend verification from Private space."});
      }
      setTimeout(()=>navigate("/",{replace:true}),1800);
    } catch (err) {
      const friendly =
        {
          "auth/email-already-in-use": "This email is already in use",
          "auth/invalid-email": "Invalid email address",
          "auth/weak-password": "Password is too weak",
        }[err.code] || "Something went wrong. Please try again";

      setMessage({ type: "danger", text: friendly });
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignup = async () => {
    try {
      setLoading(true);
      await googleLogin();
      navigate("/",{replace:true});
    } catch {
      setMessage({ type: "danger", text: "Social signup failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-left d-none d-lg-flex">
        <div className="login-left-inner">
          <div className="login-badge">Bringing Together</div>
          <h1 className="login-hero-title">Create your family space</h1>
          <p className="login-hero-sub">
            Keep travels, documents, memories, and finances organized in one secure place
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
            <div className="fw-semibold fs-4 mb-1">Create account</div>
            <div className="text-muted small">It only takes a minute</div>
          </div>

          {message && (
            <div className={`alert alert-${message.type} py-2 small`}>
              {message.text} {message.type==="warning" && <Link to="/space">Private space</Link>}
            </div>
          )}

          <form onSubmit={handleSignup}>
            <div className="mb-3">
              <label className="form-label small text-muted">Full name</label>
              <input
                className="form-control form-control-lg"
                maxLength={150} value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small text-muted">Email</label>
              <input
                type="email"
                className="form-control form-control-lg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>



            <div className="mb-3">
              <label className="form-label small text-muted">Password</label>
              <div className="input-group input-group-lg">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <div className="text-muted small mt-1">
                Minimum 6 characters
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small text-muted">Confirm password</label>
              <input
                type="password"
                className="form-control form-control-lg"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-dark btn-lg w-100"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="text-center my-3 text-muted small">or continue with</div>

          <div className="d-flex gap-2 mb-3">
            <button
              className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
              disabled={loading} onClick={handleSocialSignup}
            >
              <FaGoogle /> Google
            </button>


          </div>

          <div className="text-center small text-muted">
            Already have an account{" "}
            <Link to="/login" className="text-decoration-none">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignUp;
