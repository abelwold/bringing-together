// src/pages/ImportFatherTravel.jsx
import { useEffect } from 'react';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import travelData from '../data/travel_data_with_codes.json';
import React from 'react';
function ImportFatherTravel() {
  const db = getFirestore();
  const auth = getAuth();

  useEffect(() => {
    const uploadData = async () => {
      const user = auth.currentUser;
      if (!user) {
        alert("You must be logged in.");
        return;
      }

      for (const item of travelData) {
        try {
          await addDoc(collection(db, 'travels'), {
            ...item,
            createdBy: user.uid,
            createdAt: serverTimestamp()
          });
          console.log(`Uploaded: ${item.destination}`);
        } catch (err) {
          console.error(`Failed to upload ${item.destination}:`, err);
        }
      }

      alert("Travel data imported successfully.");
    };

    uploadData();
  }, []);

  return <div className="p-4">Importing travel data...</div>;
}

export default ImportFatherTravel;
