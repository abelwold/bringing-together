import React, { useState } from 'react';
import { getAuth, reauthenticateWithCredential, EmailAuthProvider, updatePassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function ChangePassword() {
  const auth = getAuth();
  const user = auth.currentUser;
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showMessage('danger', 'Please fill in all fields.');
      return;
    }

    if (newPassword.length < 6) {
      showMessage('danger', 'New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage('danger', 'New passwords do not match.');
      return;
    }

    if (!user) {
      showMessage('danger', 'No user is currently signed in.');
      return;
    }

    setLoading(true);

    const credential = EmailAuthProvider.credential(user.email, currentPassword);

    try {
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      showMessage('success', 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      // Optional: redirect to dashboard after 2 seconds
      setTimeout(() => navigate('/'), 2000);
    } catch (error) {
      console.error(error);
      let friendlyMessage = 'Could not change your password. Sign in again and retry.';

      if (['auth/wrong-password','auth/invalid-credential'].includes(error.code)) {
        friendlyMessage = 'The current password is incorrect.';
      } else if (error.code === 'auth/too-many-requests') {
        friendlyMessage = 'Too many attempts. Please try again later.';
      }

      showMessage('danger', friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '500px', marginTop: '40px' }}>
      <h3 className="mb-4">Change Password</h3>

      <p>Account: <strong>{user?.email?.replace(/(.{2}).+(@.+)/, '$1***$2')}</strong></p>

      {message.text && (
        <div className={`alert alert-${message.type}`} role="alert">
          {message.text}
        </div>
      )}

      <input
        className="form-control mb-2"
        type="password"
        placeholder="Current Password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
      />

      <input
        className="form-control mb-2"
        type="password"
        placeholder="New Password (min 6 characters)"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />

      <input
        className="form-control mb-3"
        type="password"
        placeholder="Confirm New Password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      <button
        className="btn btn-success w-100"
        onClick={handleChangePassword}
        disabled={loading}
      >
        {loading ? 'Updating...' : 'Update Password'}
      </button>
    </div>
  );
}

export default ChangePassword;
