import React, { useState, useEffect, useContext } from 'react';
import { getFirestore, doc, getDoc, updateDoc } from 'firebase/firestore';
import { getAuth, updateProfile } from 'firebase/auth';
import { AuthContext } from '../context/AuthContext';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';


function EditProfile() {
 const { user, setUser } = useContext(AuthContext);
  const [userData, setUserData] = useState(null);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState('');
  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const db = getFirestore();
      const userRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(userRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        setName(data.name || '');
        setBio(data.bio || '');
        setRole(data.role || 'user');
        setPreviewUrl(data.photoURL || '');
      }

      setLoading(false);
    };

    fetchData();
  }, [user]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

const handleSave = async (e) => {
  e.preventDefault();
  if (!user) return;
  setSaving(true);

  try {
    const db = getFirestore();
    const userRef = doc(db, 'users', user.uid);
    const updates = { name, bio, role };

    // Upload photo if selected
    if (photo) {
      const storage = getStorage();
      const photoRef = ref(storage, `profilePictures/${user.uid}`);
      await uploadBytes(photoRef, photo);
      const photoURL = await getDownloadURL(photoRef);

      updates.photoURL = photoURL;

      await updateProfile(user, {
        displayName: name,
        photoURL: photoURL,
      });
      setUser({ ...user });
    } else {
      await updateProfile(user, { displayName: name });
    }

    // Save to Firestore
    await updateDoc(userRef, updates);

    alert('Profile updated!');
  } catch (err) {
    console.error('Failed to update:', err);
    alert('Something went wrong');
  } finally {
    setSaving(false);
  }
};

  if (loading) return <div className="text-center mt-5">Loading profile...</div>;

  return (
    <div className="container mt-5" style={{ maxWidth: '500px' }}>
      <h3 className="mb-4">Edit Profile</h3>
      <form onSubmit={handleSave}>
        <div className="mb-3 text-center">
          <img
            src={previewUrl || 'https://ui-avatars.com/api/?name=User&background=random'}
            alt="Profile"
            className="rounded-circle mb-2"
            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
          />
          <input type="file" onChange={handleImageChange} className="form-control" />
        </div>

        <div className="mb-3">
          <label>Full Name</label>
          <input
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label>Bio</label>
          <textarea
            className="form-control"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
          ></textarea>
        </div>

        <div className="mb-3">
          <label>Role</label>
          {userData?.role === 'admin' ? (
            <select
              className="form-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          ) : (
            <input className="form-control" value={role} disabled />
          )}
        </div>

        <button className="btn btn-primary w-100" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

export default EditProfile;

