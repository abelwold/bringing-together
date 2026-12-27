import {useMemberNames} from "../useMemberNames";
import {uploadsEnabled} from "../uploads";
import { memberId } from "../private";
// /pages/AddWealthItem.jsx
import React, { useState } from 'react';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '../firebase';
import { v4 as uuidv4 } from 'uuid';

const AddWealthItem = () => {
  const people=useMemberNames();
  const db = getFirestore(app);
  const storage = getStorage(app);
  const [formData, setFormData] = useState({
    year: '',
    type: 'House',
    value: '',
    currency: 'USD',
    ownership: 'Shared',
    source: 'Bought',
    status: 'Owned',
    location: '',
    note: '',
    documentUrl: ''
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let uploadedUrl = '',filePath = '';
      if (file) {
        const fileRef = ref(storage, `private/${memberId()}/documents/${uuidv4()}-${file.name}`);
        await uploadBytes(fileRef, file);
        filePath=fileRef.fullPath;
        uploadedUrl = await getDownloadURL(fileRef);
      }

      await addDoc(collection(db, 'familyAssets'), {
        ownerId: memberId(),
        ...formData,
        value: parseFloat(formData.value),
        documentUrl: uploadedUrl, filePath,
        createdAt: Timestamp.now(),
      });

      setSuccess('Asset registered successfully!');
      setFormData({
        year: '',
        type: 'House',
        value: '',
        currency: 'USD',
        ownership: 'Shared',
        source: 'Bought',
        status: 'Owned',
        location: '',
        note: '',
        documentUrl: ''
      });
      setFile(null);
    } catch (error) {
      console.error('Error adding document: ', error);
      setSuccess('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
   <div className="page-body">
      <h3 className="mb-4 text-center">Register New Family Asset</h3>
      <form onSubmit={handleSubmit} className="bg-white p-4 shadow rounded">
        <div className="row">
          <div className="mb-3 col-md-6">
            <label className="form-label">Year</label>
            <input type="number" min="1" max="9999" name="year" className="form-control" value={formData.year} onChange={handleChange} required />
          </div>
          <div className="mb-3 col-md-6">
            <label className="form-label">Type</label>
            <select name="type" className="form-select" value={formData.type} onChange={handleChange} required>
              <option value="House">House</option>
              <option value="Land">Land</option>
              <option value="Car">Car</option>
              <option value="Business">Business</option>
              <option value="Savings">Savings</option>
              <option value="Stock">Stock</option>
              <option value="Rental">Rental</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="mb-3 col-md-4">
            <label className="form-label">Value</label>
            <input type="number" min="0" step="0.01" name="value" className="form-control" value={formData.value} onChange={handleChange} required />
          </div>
          <div className="mb-3 col-md-4">
            <label className="form-label">Currency</label>
            <select name="currency" className="form-select" value={formData.currency} onChange={handleChange}>
              <option value="USD">USD</option>
              <option value="ETB">ETB</option>
              <option value="EUR">EUR</option>
              <option value="PLN">PLN</option>
            </select>
          </div>
          <div className="mb-3 col-md-4">
            <label className="form-label">Ownership</label>
            <select name="ownership" className="form-select" value={formData.ownership} onChange={handleChange}>
              {people.map(name=><option key={name}>{name}</option>)}
              <option value="Shared">Shared</option>
            </select>
          </div>
          <div className="mb-3 col-md-6">
            <label className="form-label">Source</label>
            <select name="source" className="form-select" value={formData.source} onChange={handleChange}>
              <option value="Bought">Bought</option>
              <option value="Gifted">Gifted</option>
              <option value="Inherited">Inherited</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="mb-3 col-md-6">
            <label className="form-label">Status</label>
            <select name="status" className="form-select" value={formData.status} onChange={handleChange}>
              <option value="Owned">Owned</option>
              <option value="Rented Out">Rented Out</option>
              <option value="Sold">Sold</option>
            </select>
          </div>
          <div className="mb-3 col-12">
            <label className="form-label">Location</label>
            <input type="text" name="location" className="form-control" value={formData.location} onChange={handleChange} required />
          </div>
          <div className="mb-3 col-12">
            <label className="form-label">Note</label>
            <textarea name="note" className="form-control" rows="3" value={formData.note} onChange={handleChange}></textarea>
          </div>
          <div className="mb-3 col-12">
            <label className="form-label">Upload Document (PDF/Image)</label>
            {uploadsEnabled ? <input type="file" onChange={handleFileChange} className="form-control" accept=".pdf,image/*" /> : <small>Attachments are awaiting file storage setup.</small>}
          </div>
        </div>
        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading ? 'Submitting...' : 'Add Asset'}
        </button>
        {success && <div className="alert alert-info mt-3">{success}</div>}
      </form>
    </div>
  );
};

export default AddWealthItem;
