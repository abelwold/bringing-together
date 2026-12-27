import {uploadsEnabled} from "../uploads";
import { memberId } from "../private";
import React, { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db, storage } from "../firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function EditResidenceModal({ residence, onClose }) {
  const [formData, setFormData] = useState({
    ...residence,
    photoUrl: residence.photoUrl || "",
  });
  const [uploading, setUploading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    const imageRef = ref(storage, `private/${memberId()}/residence_photos/${residence.id}.jpg`);
    try{await uploadBytes(imageRef, file);
    const downloadURL = await getDownloadURL(imageRef);
    setFormData(prev => ({ ...prev, photoUrl: downloadURL }));
    }catch{alert("Could not upload photo.");}finally{setUploading(false);}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const docRef = doc(db, "residences", residence.id);
    if(!formData.location.trim()|| !formData.from || (formData.to && formData.from>formData.to))return alert("Check the location and date range.");
    try{
      const data={...formData};
      delete data.id;
      await updateDoc(docRef,data);
      onClose();
    }catch{alert("Could not save your residence.");}
  };

  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(0,0,0,0.7)",
      display: "flex", justifyContent: "center", alignItems: "center",
      zIndex: 1000,
    }}>
      <div style={{
  backgroundColor: "#222",
  color: "#fff",
  padding: "2rem",
  borderRadius: "8px",
  width: "90%",
  maxWidth: "600px",
  maxHeight: "90vh",
  overflowY: "auto"
}}>
        <h2>Edit Residence</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
  <div style={{ flex: "1 1 60%" }}>
    <label>Location</label>
    <input name="location" value={formData.location} onChange={handleChange} style={inputStyle} />

    <label>From</label>
    <input type="date" name="from" value={formData.from} onChange={handleChange} style={inputStyle} />

    <label>To</label>
    <input type="date" name="to" value={formData.to} onChange={handleChange} style={inputStyle} />

    <label>Description</label>
    <textarea name="description" value={formData.description} onChange={handleChange} style={inputStyle} />

    <label>Upload Picture</label>
    {uploadsEnabled ? <input
      type="file"
      accept="image/*"
      onChange={(e) => handleImageUpload(e.target.files[0])}
      style={{ marginBottom: "1rem" }}
    /> : <small>Attachments are awaiting file storage setup.</small>}

    {uploading && <p>Uploading image...</p>}

    <button type="submit" style={buttonStyle}>Save</button>
    <button type="button" onClick={onClose} style={{ ...buttonStyle, marginLeft: "10px", backgroundColor: "#555" }}>Cancel</button>
  </div>

  {/* Image Preview Section */}
  {formData.photoUrl && (
    <div style={{ flex: "1 1 35%", maxWidth: "200px" }}>
      <img
        src={formData.photoUrl}
        alt="Residence"
        style={{
          width: "100%",
          borderRadius: "8px",
          objectFit: "cover",
          border: "2px solid #444"
        }}
      />
    </div>
  )}
</form>

      </div>
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  marginBottom: "1rem",
  padding: "0.5rem",
  borderRadius: "4px",
  border: "1px solid #999",
  backgroundColor: "#333",
  color: "#fff"
};

const buttonStyle = {
  padding: "10px 20px",
  backgroundColor: "#facc15",
  color: "#000",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer"
};
