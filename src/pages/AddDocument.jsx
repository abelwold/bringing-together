import {uploadsEnabled} from "../uploads";
import { memberId } from "../private";
import { useState } from 'react';
import React from 'react';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getAuth } from 'firebase/auth';
import { app } from '../firebase';

function AddDocument() {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    uploadedBy: '',
    belongsTo: '',
    dateUploaded: '',
    expirationDate: '',
    issuingAuthority: '',
    locationIssued: '',
    description: '',
    file: null,
  });
  const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);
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

  if (!formData.file || formData.file.type !== 'application/pdf') {
    return alert('Please upload a valid PDF file.');
  }

  try {
    const fileRef = ref(storage, `private/${memberId()}/documents/${Date.now()}-${formData.file.name}`);
    await uploadBytes(fileRef, formData.file);
    const fileUrl = await getDownloadURL(fileRef);

    const docData = {
      title: formData.title,
      category: formData.category,
      uploadedBy: formData.uploadedBy,
      belongsTo: formData.belongsTo,
      dateUploaded: formData.dateUploaded,
      expirationDate: formData.expirationDate || '',
      issuingAuthority: formData.issuingAuthority,
      locationIssued: formData.locationIssued,
      description: formData.description,
      fileUrl,
      fileName: formData.file.name,
      uploadedAt: Timestamp.now(),
      uploadedByUid: memberId(),
    };

    await addDoc(collection(db, 'documents'), docData);
    alert('Document uploaded successfully!');

    setFormData({
      title: '',
      category: '',
      uploadedBy: '',
      belongsTo: '',
      dateUploaded: '',
      expirationDate: '',
      issuingAuthority: '',
      locationIssued: '',
      description: '',
      file: null,
    });
  } catch (err) {
    console.error('Upload failed:', err);
    alert('Failed to upload document.');
  }
};

  if (!uploadsEnabled) return <section className="container py-5"><h2>File uploads are unavailable</h2><p>Family file storage is awaiting setup.</p><a href="/">Back to dashboard</a></section>;
  return (
 <div className="page-body">

      <h5 className="mb-4">Add Document</h5>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            type="text"
            name="title"
            className="form-control"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Category</label>
          <select
            name="category"
            className="form-select"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select category</option>
            <option value="ID">ID</option>
            <option value="Certificate">Certificate</option>
            <option value="Resume">Resume</option>
            <option value="Official">Official</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Uploaded By</label>
          <select
            name="uploadedBy"
            className="form-select"
            value={formData.uploadedBy}
            onChange={handleChange}
            required
          >
            <option value="">Select person</option>
            <option value="Father">Father</option>
            <option value="Mother">Mother</option>
            <option value="Winta">Winta</option>
            <option value="Abel">Abel</option>
            <option value="Hiyab">Hiyab</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Belongs To</label>
          <select
            name="belongsTo"
            className="form-select"
            value={formData.belongsTo}
            onChange={handleChange}
            required
          >
            <option value="">Select owner</option>
            <option value="Father">Father</option>
            <option value="Mother">Mother</option>
            <option value="Winta">Winta</option>
            <option value="Abel">Abel</option>
            <option value="Hiyab">Hiyab</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Date Uploaded</label>
          <input
            type="date"
            name="dateUploaded"
            className="form-control"
            value={formData.dateUploaded}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Expiration Date <span className="text-muted">(optional)</span></label>
          <input
            type="date"
            name="expirationDate"
            className="form-control"
            value={formData.expirationDate}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Issuing Authority</label>
          <input
            type="text"
            name="issuingAuthority"
            className="form-control"
            value={formData.issuingAuthority}
            onChange={handleChange}
            placeholder="e.g., Addis University, Government Office"
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Location Issued</label>
          <input
            type="text"
            name="locationIssued"
            className="form-control"
            value={formData.locationIssued}
            onChange={handleChange}
            placeholder="e.g., Addis Ababa, Mekelle"
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className="form-control"
            rows="3"
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Upload PDF File</label>
          <input
            type="file"
            name="file"
            className="form-control"
            accept="application/pdf"
            onChange={handleChange}
            required
          />
        </div>

        {formData.file && (
          <div className="mb-3">
            <a
              href={URL.createObjectURL(formData.file)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-primary btn-sm"
            >
              Preview PDF
            </a>
          </div>
        )}

        <button type="submit" className="btn btn-success">
          Upload Document
        </button>
      </form>
    </div>
  );
}

export default AddDocument;
