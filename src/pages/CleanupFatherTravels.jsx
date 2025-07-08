// src/pages/CleanupFatherTravels.jsx
import { useEffect } from 'react';
import { getFirestore, collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import React from 'react';
 

function CleanupFatherTravels() {
  const db = getFirestore();
  const auth = getAuth();

  useEffect(() => {
    const deleteDuplicates = async () => {
      const user = auth.currentUser;
      if (!user) {
        alert("You must be logged in.");
        return;
      }

      const q = query(
        collection(db, 'travels'),
        where('traveler', '==', 'Father'),
        where('createdBy', '==', user.uid)
      );

      const snapshot = await getDocs(q);

      const deletions = snapshot.docs.map((docSnap) =>
        deleteDoc(doc(db, 'travels', docSnap.id))
      );

      await Promise.all(deletions);
      alert(`Deleted ${snapshot.docs.length} entries for Father.`);
    };

    deleteDuplicates();
  }, []);

  return <div className="p-4">Cleaning up Father’s travel duplicates...</div>;
}

export default CleanupFatherTravels;
