
import React, { useState } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';


function ForgotPassword() {
    const [email, setEmail] = useState('');
    const navigate = useNavigate();
  
    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!email) {
        alert('Please enter your email address');
        return;
      }
  
      try {
        await sendPasswordResetEmail(auth, email);
        alert('Password reset email sent!');
        navigate('/login');
      } catch (error) {
        alert('Failed to send reset email: ' + error.message);
      }
    };
  
    return (
      <div className="d-flex flex-column flex-md-row vh-100 w-100">
        {/* Right side image */}
        <div
          className="d-none d-md-block"
          style={{
            flex: 1,
            backgroundImage: "url('/images/login-art.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
  
        {/* Form side */}
        <div className="d-flex flex-column justify-content-center align-items-center p-5" style={{ flex: 1, backgroundColor: '#fff' }}>
          <img src="/images/bringing_together_logo_transparent.png" alt="Logo" style={{ maxWidth: '80px', marginBottom: '20px' }} />
          <h4 className="text-center fw-bold mb-1">Reset Password</h4>
          <p className="text-muted mb-4 text-center">Enter your email and we’ll send you reset instructions.</p>
  
          <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '350px' }}>
            <input
              type="email"
              placeholder="Email Address"
              className="form-control mb-3"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn w-100" style={{ backgroundColor: '#ff2aac', color: '#fff' }}>
              Send Reset Link
            </button>
          </form>
        </div>
      </div>
    );
  }
  
  export default ForgotPassword;
  