import React, { useEffect } from 'react';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import travelData from '../data/brothers_sister_travels.json'; // adjust path if needed

function ImportFamilyTravels() {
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
          console.log(`Uploaded: ${item.destination} (${item.traveler})`);
        } catch (err) {
          console.error(`Failed to upload ${item.destination}:`, err);
        }
      }

      alert("✅ Family travel data imported successfully.");
    };

    uploadData();
  }, []);

  return <div className="p-4">Importing family travel data...</div>;
}

export default ImportFamilyTravels;
