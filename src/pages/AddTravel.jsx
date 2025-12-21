// src/pages/AddTravel.jsx

import { useState } from 'react';
import countries from '../data/countries';
import React from 'react';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';


function AddTravel() {
  const [formData, setFormData] = useState({
    destination: '',
    countryCode: '',
    traveler: '',
    date: '',
    type: '',
    description: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Auto fill ISO code when destination is selected
    if (name === 'destination') {
      const selected = countries.find((c) => c.name === value);
      setFormData({
        ...formData,
        destination: value,
        countryCode: selected ? selected.code : '',
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  const db = getFirestore();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  if (!currentUser) {
    alert('You must be logged in to add travel.');
    return;
  }

  try {
    await addDoc(collection(db, 'travels'), {
      ...formData,
      createdBy: currentUser.uid,
      createdAt: serverTimestamp()
    });

    alert(`Travel to ${formData.destination} added.`);
    // Optionally reset the form
    setFormData({
      destination: '',
      countryCode: '',
      traveler: '',
      date: '',
      type: '',
      description: '',
    });
  } catch (error) {
    console.error('Error adding travel:', error);
    console.log("countries count", countries.length);

    alert('Failed to save travel entry.');
  }
};
console.log("countries length:", countries.length);

  return (
    <div className="page-body">

  <div className="col-12 col-md-8 col-lg-6 mx-auto">

      <h5 className="mb-4">Add Travel</h5>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Destination</label>
          <select
            name="destination"
            className="form-select w-100"
            value={formData.destination}
            onChange={handleChange}
            required
          >
            <option value="">Select a country</option>
            {countries.map((country) => (
              <option key={country.code} value={country.name}>
                {country.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Country Code</label>
          <input
            type="text"
            name="countryCode"
            className="form-control"
            value={formData.countryCode}
            readOnly
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Traveler</label>
          <select
            name="traveler"
            className="form-select"
            value={formData.traveler}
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
          <label className="form-label">Trip Type</label>
          <select
            name="type"
            className="form-select"
            value={formData.type}
            onChange={handleChange}
          >
            <option value="">Select type</option>
            <option value="Vacation">Vacation</option>
            <option value="Business">Business</option>
            <option value="Visit">Visit</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Date</label>
          <input
            type="date"
            name="date"
            className="form-control"
            value={formData.date}
            onChange={handleChange}
            required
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

        <button type="submit" className="btn btn-success">
          Add Travel
        </button>
      </form>
    </div>
    </div>
  );
}

export default AddTravel;
