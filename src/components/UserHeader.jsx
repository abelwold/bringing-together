// src/components/UserHeader.jsx
import React, { useState, useEffect, useContext } from 'react';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { AuthContext } from '../context/AuthContext';

function UserHeader() {
  const { user } = useContext(AuthContext);
  const [userData, setUserData] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;

      try {
        const db = getFirestore();
        const userDoc = await getDoc(doc(db, 'users', user.uid));

        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
      } catch (err) {
        console.error('Failed to fetch user data:', err);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchUserData();
  }, [user]);

  return (
    <div className="d-flex justify-content-end align-items-center p-3 bg-light shadow-sm mb-3">
      {loadingProfile ? (
        <span>Loading profile...</span>
      ) : userData ? (
        <div className="d-flex align-items-center gap-2">
          <img
            src={userData.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=random`}
            alt="Profile"
            className="rounded-circle"
            style={{ width: '40px', height: '40px', objectFit: 'cover' }}
          />
          <div className="text-end">
            <div className="fw-bold">{userData.name}</div>
            <div style={{ fontSize: '0.85rem' }}>{userData.email}</div>
            <div style={{ fontSize: '0.75rem' }} className="text-muted">
              Role: {userData.role} | Since: {userData.createdAt?.toDate().toDateString()}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-danger">User profile not found.</div>
      )}
    </div>
  );
}

export default UserHeader;
