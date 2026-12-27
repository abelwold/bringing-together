import {uploadsEnabled} from "../uploads";
import { memberId } from "../private";
import { useState } from 'react';
import React from 'react';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';
import { app } from '../firebase'; // adjust path if different
import { getAuth } from 'firebase/auth';

function AddPicture() {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    takenBy: '',
    dateTaken: '',
    description: '',
    file: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'file') {
      setFormData({ ...formData, file: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.file) {
    return alert('Please upload an image.');
  }

  try {
    const storage = getStorage(app);
    const fileRef = ref(storage, `private/${memberId()}/pictures/${Date.now()}_${formData.file.name}`);
    await uploadBytes(fileRef, formData.file);
    const downloadURL = await getDownloadURL(fileRef);
const auth = getAuth();
const user = auth.currentUser;
    const db = getFirestore(app);
    await addDoc(collection(db, 'pictures'), {
      title: formData.title,
      category: formData.category,
      takenBy: formData.takenBy,
      dateTaken: formData.dateTaken,
      description: formData.description,
      url: downloadURL,
      uploaderId: user.uid,
      createdAt: Timestamp.now()
    });

    alert('Picture uploaded and saved successfully!');
    setFormData({
      title: '',
      category: '',
      takenBy: '',
      dateTaken: '',
      description: '',
      file: null,
    });

  } catch (error) {
    console.error('Upload error:', error);
    alert('Failed to upload picture.');
  }
};


  if (!uploadsEnabled) return <section className="container py-5"><h2>File uploads are unavailable</h2><p>Family file storage is awaiting setup.</p><a href="/">Back to dashboard</a></section>;
  return (
    <div className="page-body">
      <h5 className="mb-4">Add Picture</h5>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input type="text" name="title" className="form-control" value={formData.title} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label className="form-label">Category</label>
          <select name="category" className="form-select" value={formData.category} onChange={handleChange} required>
            <option value="">Select category</option>
            <option value="Family">Family</option>
            <option value="Travel">Travel</option>
            <option value="Celebration">Celebration</option>
            <option value="Random">Random</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Uploaded By</label>
          <select name="takenBy" className="form-select" value={formData.takenBy} onChange={handleChange} required>
            <option value="">Select person</option>
            <option value="Father">Father</option>
            <option value="Mother">Mother</option>
            <option value="Winta">Winta</option>
            <option value="Abel">Abel</option>
            <option value="Hiyab">Hiyab</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Date Taken</label>
          <input type="date" name="dateTaken" className="form-control" value={formData.dateTaken} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea name="description" className="form-control" value={formData.description} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="form-label">Picture File</label>
          <input type="file" name="file" accept="image/*,application/pdf" className="form-control" onChange={handleChange} required />
        </div>

        {formData.file && (
          <div className="mb-3">
            <img
              src={URL.createObjectURL(formData.file)}
              alt="Preview"
              className="img-thumbnail"
              style={{ maxWidth: "200px" }}
            />
          </div>
        )}

        <button type="submit" className="btn btn-success">Upload Picture</button>
      </form>
    </div>

  );
}

export default AddPicture;
