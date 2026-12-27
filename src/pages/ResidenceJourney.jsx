import { records } from "../private";

import React, { useEffect, useState } from "react";
import { onSnapshot, query, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import Lottie from "lottie-react";
import truckAnim from "../assets/truck.json";
import { motion, AnimatePresence } from "framer-motion";
import EditResidenceModal from "../components/EditResidenceModal";


export default function ResidenceJourneyStepper() {
  const [residences, setResidences] = useState([]);
  const [filteredResidences, setFilteredResidences] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMember, setSelectedMember] = useState("All");
  const [direction, setDirection] = useState(0); // 1 for next, -1 for back
  const [isEditing, setIsEditing] = useState(false);
const [editingResidence, setEditingResidence] = useState(null);



  useEffect(() => {
    const q = query(records("residences"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => new Date(a.from) - new Date(b.from));
      setResidences(data);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (selectedMember === "All") {
      setFilteredResidences(residences);
    } else {
      const filtered = residences.filter(res =>
        res.members.includes(selectedMember)
      );
      setFilteredResidences(filtered);
    }
    setCurrentIndex(0); // reset stepper to start
  }, [selectedMember, residences]);

  const current = filteredResidences[currentIndex];

  const uniqueMembers = Array.from(new Set(residences.flatMap(r => r.members)));

  return (

  <div className="page-body">
    <div style={{ padding: "2rem", backgroundColor: "#111", color: "#fff", minHeight: "100vh" }}>
      <h2 style={{ color: "#facc15", marginBottom: "1rem" }}>🚚 The Road We Took</h2>

      {/* Filter */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label style={{ marginRight: "10px" }}>Filter by Member:</label>
        <select
          value={selectedMember}
          onChange={(e) => setSelectedMember(e.target.value)}
          style={{ padding: "6px", borderRadius: "6px" }}
        >
          <option value="All">All</option>
          {uniqueMembers.map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
<AnimatePresence mode="wait">
  {current && (
    <motion.div
     key={currentIndex}
  initial={{ opacity: 0, x: 100 }}
  animate={{ opacity: 1, x: 0 }}
  exit={{ opacity: 0, x: -100 }}
  transition={{ duration: 0.5 }}
  style={{
    display: "flex",
    gap: "20px",
    backgroundColor: "#2a2a2a",
    padding: "20px",
    borderRadius: "10px",
    alignItems: "flex-start",
    marginTop: "30px",
    flexWrap: "wrap", // for mobile
  }}
>
  {/* LEFT: Residence Details */}
  <div style={{ flex: "1 1 60%" }}>
    <h2 style={{ color: "#facc15" }}>{current.location}</h2>
    <p>{current.description}</p>
    <p><strong>From:</strong> {current.from}</p>
    <p><strong>To:</strong> {current.to || "Present"}</p>
    <p><strong>Family Members:</strong> {current.members.join(", ")}</p>
  </div>

  {/* RIGHT: Image (if exists) */}
  {current.photoUrl && (
    <div style={{ flex: "1 1 35%", maxWidth: "250px" }}>
      <img
        src={current.photoUrl}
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

    <button
  onClick={() => {
    setEditingResidence(current);
    setIsEditing(true);
  }}
  style={{
    padding: "8px 16px",
    marginRight: "10px",
    backgroundColor: "#333",
    color: "#fff",
    borderRadius: "4px",
    border: "1px solid #555",
    cursor: "pointer",
  }}
>
  ✏️ Edit
</button>
<button
  onClick={() => {
    if (confirm("Delete this residence?")) {
      deleteDoc(doc(db, "residences", current.id));
    }
  }}
  style={{
    padding: "8px 16px",
    backgroundColor: "#550000",
    color: "#fff",
    borderRadius: "4px",
    border: "1px solid #a00",
    cursor: "pointer",
  }}
>
  🗑️ Delete
</button>


   </motion.div>
  )}
</AnimatePresence>

{isEditing && editingResidence && (
  <EditResidenceModal
    residence={editingResidence}
    onClose={() => setIsEditing(false)}
  />
)}

      {/* Controls */}
      <div style={{ marginTop: "2rem", display: "flex", justifyContent: "center", gap: "1rem" }}>
       <button onClick={() => {
  setDirection(-1);
  setCurrentIndex(i => Math.max(0, i - 1));
}}
          disabled={currentIndex === 0}
          style={{
            padding: "10px 20px",
            backgroundColor: "#333",
            color: "#fff",
            border: "1px solid #555",
            borderRadius: "6px",
            cursor: currentIndex === 0 ? "not-allowed" : "pointer"
          }}
        >
          ⬅ Back
        </button>
       <button onClick={() => {
  setDirection(1);
  setCurrentIndex(i => Math.min(filteredResidences.length - 1, i + 1));
}}
          disabled={currentIndex === filteredResidences.length - 1}
          style={{
            padding: "10px 20px",
            backgroundColor: "#333",
            color: "#fff",
            border: "1px solid #555",
            borderRadius: "6px",
            cursor: currentIndex === filteredResidences.length - 1 ? "not-allowed" : "pointer"
          }}
        >
          Next ➡
        </button>
      </div>
    </div>
  </div>
  );
}
