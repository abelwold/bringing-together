import {saveProfile} from "../profile";
import {uploadsEnabled} from "../uploads";
import { memberId } from "../private";
import React, { useState, useEffect, useContext } from 'react';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { AuthContext } from '../context/AuthContext';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';


function EditProfile() {
 const { user } = useContext(AuthContext);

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

        setName(data.name || '');
        setBio(data.bio || '');
        setRole(data.role || 'user');
        setPreviewUrl(data.photoURL || '');
      }

      setLoading(false);
    };

    fetchData().catch(()=>{setLoading(false);alert("Profile could not be loaded.");});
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
  if (!user || !name.trim()) return;
  setSaving(true);

  try {
    const updates = { name:name.trim(), bio };

    // Upload photo if selected
    if (photo) {
      const storage = getStorage();
      const photoRef = ref(storage, `private/${memberId()}/profilePictures/${user.uid}`);
      await uploadBytes(photoRef, photo);
      const photoURL = await getDownloadURL(photoRef);

      updates.photoURL = photoURL;

      await updateProfile(user, {
        displayName: name,
        photoURL: photoURL,
      });

    } else {
      await updateProfile(user, { displayName: name });
    }

    // Save to Firestore
    await saveProfile(user,updates);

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
   <div className="page-body">
      <h3 className="mb-4">Edit Profile</h3>
      <form onSubmit={handleSave}>
        <div className="mb-3 text-center">
          <img
            src={previewUrl || '/images/bringing_together_logo_transparent.png'}
            alt="Profile"
            className="rounded-circle mb-2"
            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
          />
          {uploadsEnabled ? <input type="file" onChange={handleImageChange} className="form-control" /> : <small>Attachments are awaiting file storage setup.</small>}
        </div>

        <div className="mb-3">
          <label>Full Name</label>
          <input
            className="form-control"
            maxLength={150} value={name}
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
          <input className="form-control" value={role} disabled />
        </div>

        <button className="btn btn-primary w-100" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

export default EditProfile;

