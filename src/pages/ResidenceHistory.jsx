// src/pages/ResidenceHistory.jsx
import React, { useEffect, useState } from "react";
import {
  getFirestore,
  collection,
  getDocs,
  query,
  orderBy
} from "firebase/firestore";
import { app } from "../firebase";

export default function ResidenceHistory() {
  const [residences, setResidences] = useState([]);

  useEffect(() => {
    const fetchResidences = async () => {
      const db = getFirestore(app);
      const q = query(
        collection(db, "residences"),
        orderBy("from", "desc")
      );

      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      setResidences(list);
    };

    fetchResidences();
  }, []);

  return (
    <div className="page-body">
      <h6 className="mb-3">🏠 Residence History</h6>

      {residences.length === 0 ? (
        <p className="text-muted">No residence records found.</p>
      ) : (
        <ul className="list-group">
          {residences.map((res) => (
            <li key={res.id} className="list-group-item">
              👤 <strong>{res.members.join(", ")}</strong> lived in{" "}
              <strong>{res.location}</strong>
              <br />
              📅 from {res.from}{" "}
              {res.to ? `to ${res.to}` : "(currently living here)"}
              <br />
              <small className="text-muted">{res.description}</small>

          {res.familyActivities && res.familyActivities.length > 0 && (
  <ul className="small ps-3 mt-2 mb-1">
    {res.familyActivities.map((act, i) => (
      <li key={i}>👤 <strong>{act.name}</strong> – <em>{act.activity}</em></li>
    ))}
  </ul>
)}

            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
