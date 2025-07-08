// components/EditResidenceModal.jsx
import React, { useState, useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function EditResidenceModal({ residence, onClose }) {
  const [formData, setFormData] = useState({ ...residence });

  useEffect(() => {
    setFormData({ ...residence });
  }, [residence]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ref = doc(db, "residences", residence.id);
    await updateDoc(ref, formData);
    onClose();
  };

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center"
    }}>
      <form onSubmit={handleSubmit} style={{ backgroundColor: "#fff", color: "#000", padding: "20px", borderRadius: "8px", width: "300px" }}>
        <h3>Edit Residence</h3>
        <input name="location" value={formData.location} onChange={handleChange} placeholder="Location" style={{ width: "100%", marginBottom: "10px" }} />
        <input name="from" value={formData.from} onChange={handleChange} placeholder="From Date" style={{ width: "100%", marginBottom: "10px" }} />
        <input name="to" value={formData.to} onChange={handleChange} placeholder="To Date" style={{ width: "100%", marginBottom: "10px" }} />
        <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" style={{ width: "100%", marginBottom: "10px" }} />
        <button type="submit">Save</button>
        <button type="button" onClick={onClose} style={{ marginLeft: "10px" }}>Cancel</button>
      </form>
    </div>
  );
}
