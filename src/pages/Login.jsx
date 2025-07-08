import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setUser(userCredential.user);
      navigate('/');
    } catch (error) {
      alert('Login failed: ' + error.message);
    }
  };

  return (
    <div className="d-flex flex-column flex-md-row vh-100 w-100">
      <div
        className="d-none d-md-block"
        style={{
          flex: 1,
          backgroundImage: "url('/images/login-art.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="d-flex flex-column justify-content-center align-items-center p-5" style={{ flex: 1, backgroundColor: '#fff' }}>
        <img src="/images/bringing_together_logo_transparent.png" alt="Logo" style={{ maxWidth: '80px', marginBottom: '20px' }} />
        <h4 className="text-center fw-bold mb-1">Bringing Together</h4>
        <p className="text-muted mb-4 text-center">Please login to your account by filling the form:</p>

        <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '350px' }}>
          <input
            type="email"
            placeholder="Email Address"
            className="form-control mb-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="form-control mb-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <input type="checkbox" id="remember" className="me-1" />
              <label htmlFor="remember" className="small">Remember me</label>
            </div>
            <Link to="/forgot-password" className="small text-decoration-none">Forgot password?</Link>
          </div>
          <div className="d-grid mb-2">
            <button type="submit" className="btn" style={{ backgroundColor: '#ff2aac', color: '#fff' }}>LOGIN</button>
          </div>
          <div className="d-grid">
            <Link to="/signup" className="btn btn-outline-secondary text-center">SIGN UP</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
