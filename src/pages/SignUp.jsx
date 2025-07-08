import React, { useState } from 'react';
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
} from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';
import { app } from '../firebase';
import { FaGoogle, FaFacebookF } from 'react-icons/fa';

function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState('parent');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const auth = getAuth();
  const db = getFirestore(app);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirm || !role) {
      showMessage('danger', 'Please fill in all fields.');
      return;
    }

    if (password !== confirm) {
      showMessage('danger', 'Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      showMessage('danger', 'Password should be at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });
      await sendEmailVerification(user);

      const rolePermissions = {
        parent: ['viewChildren', 'manageTravel'],
        child: ['viewSelf'],
        admin: ['*'],
      };

      await setDoc(doc(db, 'users', user.uid), {
        name,
        email,
        role,
        permissions: [],
        createdAt: new Date(),
      });

      showMessage('success', 'Account created successfully! Verification email sent.');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      const friendlyError = {
        'auth/email-already-in-use': 'This email is already in use.',
        'auth/invalid-email': 'Invalid email address.',
        'auth/weak-password': 'Password is too weak.',
      }[err.code] || 'Something went wrong. Please try again.';
      showMessage('danger', friendlyError);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignup = async (provider) => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      await setDoc(doc(db, 'users', user.uid), {
        name: user.displayName,
        email: user.email,
        role: 'user',
        permissions: [],
        createdAt: new Date(),
      }, { merge: true });

      showMessage('success', 'Signed up successfully!');
      navigate('/');
    } catch (error) {
      console.error(error);
      showMessage('danger', 'Social signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: '400px' }}>
      <h3 className="text-center mb-4">Create Account</h3>
      <form onSubmit={handleSignup}>
        {message.text && (
          <div className={`alert alert-${message.type}`} role="alert">
            {message.text}
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="name">Full Name</label>
          <input
            type="text"
            id="name"
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="role">Role</label>
          <select
            id="role"
            className="form-control"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="user">Family Memeber</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="mb-3">
          <label htmlFor="password">Password</label>
          <div className="input-group">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex="-1"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {password && password.length < 6 && (
            <small className="text-danger">Password is too short</small>
          )}
        </div>

        <div className="mb-3">
          <label htmlFor="confirm">Confirm Password</label>
          <input
            type="password"
            id="confirm"
            className="form-control"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary w-100 mb-3" disabled={loading}>
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>

      <div className="text-center mb-3">or sign up with</div>
      <div className="d-flex justify-content-between mb-3">
        <button className="btn btn-outline-danger w-100 me-2 d-flex align-items-center justify-content-center gap-2" onClick={() => handleSocialSignup(new GoogleAuthProvider())}>
          <FaGoogle /> Google
        </button>
        <button className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2" onClick={() => handleSocialSignup(new FacebookAuthProvider())}>
          <FaFacebookF /> Facebook
        </button>
      </div>

      <div className="text-center">
        Already have an account? <Link to="/login">Sign In</Link>
      </div>
    </div>
  );
}

export default SignUp;
