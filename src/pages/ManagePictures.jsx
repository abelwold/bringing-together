import { records } from "../private";
import { useState } from 'react';
import React from 'react';
import { useEffect } from 'react';
import { getFirestore, getDocs } from 'firebase/firestore';
import { app } from '../firebase'; 
import { doc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { Timestamp } from 'firebase/firestore';
import { deleteDoc } from 'firebase/firestore';
import { getStorage, ref, deleteObject } from 'firebase/storage';
import { toast } from 'react-toastify';




function ManagePictures() {
  const [pictures, setPictures] = useState([]);

const user = getAuth().currentUser;
  const [filter, setFilter] = useState('All');
  const [selectedPicture, setSelectedPicture] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const db = getFirestore(app);



  const filteredPictures =
    filter === 'All'
      ? pictures
      : pictures.filter((pic) => pic.takenBy === filter);

  const handleDelete = async () => {
  if (!selectedPicture || !selectedPicture.id) return;

  const confirm = window.confirm(`Are you sure you want to delete "${selectedPicture.title}"?`);
  if (!confirm) return;

  try {
    const db = getFirestore(app);
    const storage = getStorage(app);

    // Delete from Firebase Storage
    const fileRef = ref(storage, decodeURIComponent(new URL(selectedPicture.url).pathname.replace(/^\/v0\/b\/[^/]+\/o\//, '')));
    await deleteObject(fileRef);

    // Delete from Firestore
    await deleteDoc(doc(db, 'pictures', selectedPicture.id));

    // Update local state
    setPictures(prev => prev.filter(pic => pic.id !== selectedPicture.id));
    setSelectedPicture(null);
    setShowModal(false);

    alert('Picture deleted successfully.');
  } catch (error) {
    console.error('Delete failed:', error);
    alert('Failed to delete picture. Please try again.');
  }
};
useEffect(() => {
  const fetchPictures = async () => {
    try {
      const db = getFirestore(app);
      const snapshot = await getDocs(records("pictures"));
      const pictureList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPictures(pictureList);
    } catch (error) {
      console.error('Error fetching pictures:', error);
    }
  };

  fetchPictures();
}, []);

  return (
    <div className="page-body">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Manage Pictures</h5>
        <select
          className="form-select w-auto"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All</option>
          <option value="Father">Father</option>
          <option value="Mother">Mother</option>
          <option value="Winta">Winta</option>
          <option value="Abel">Abel</option>
          <option value="Hiyab">Hiyab</option>
        </select>
      </div>

      <div className="d-flex flex-wrap gap-4">
        {filteredPictures.map((pic) => (
          <div
            key={pic.id}
            className="card"
            style={{ width: '300px', flexShrink: 0 }}
          >
            <img
              src={pic.url}
              className="card-img-top"
              alt={pic.title}
              style={{ height: '180px', objectFit: 'cover', cursor: 'pointer' }}
              onClick={() => {
                setSelectedPicture(pic);
                setShowModal(true);
                setIsEditing(false);
              }}
            />
            <div className="card-body">
              <h6 className="card-title">{pic.title}</h6>
              <p className="card-text small mb-1">
                <strong>Category:</strong> {pic.category}
              </p>
              <p className="card-text small mb-1">
                <strong>Uploaded By:</strong> {pic.takenBy}
              </p>
              <p className="card-text small mb-0">
                <strong>Date:</strong> {pic.dateTaken}
              </p>
            </div>
          </div>
        ))}

        {filteredPictures.length === 0 && (
          <div className="text-muted text-center w-100 mt-4">
            <p>No pictures found for <strong>{filter}</strong>.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {selectedPicture && showModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {isEditing ? 'Edit Picture Details' : selectedPicture.title}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                {isEditing ? (
                <form
  onSubmit={async (e) => {
    e.preventDefault();

    if (!editData || !editData.id) {
      alert("Something went wrong: no picture selected.");
      return;
    }

    try {
      const db = getFirestore(app);
      // Update the document in Firestore using editData values
     if (!editData || !editData.id) {
  alert("Missing picture ID.");
  return;
}

const updatePayload = {
  title: editData.title || '',
  category: editData.category || '',
  takenBy: editData.takenBy || '',
  dateTaken: editData.dateTaken || '',
  updatedAt: Timestamp.now(), // optional but useful
};

console.log('Updating document:', editData.id, updatePayload);

await updateDoc(doc(db, 'pictures', editData.id), updatePayload);


      // Update local state with the new editData
      setPictures((prev) =>
        prev.map((pic) => (pic.id === editData.id ? { ...pic, ...editData } : pic))
      );

      setIsEditing(false);
      setSelectedPicture(editData);
    } catch (error) {
      console.error('Update failed:', error);
      alert('Failed to update. Try again.');
    }
  }}
>

                    <div className="mb-3">
                      <label className="form-label">Title</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editData.title}
                        onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Category</label>
                      <select
                        className="form-select"
                        value={editData.category}
                        onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                      >
                        <option value="Family">Family</option>
                        <option value="Travel">Travel</option>
                        <option value="Celebration">Celebration</option>
                        <option value="Random">Random</option>
                      </select>
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Taken By</label>
                      <select
                        className="form-select"
                        value={editData.takenBy}
                        onChange={(e) => setEditData({ ...editData, takenBy: e.target.value })}
                      >
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Winta">Winta</option>
                        <option value="Abel">Abel</option>
                        <option value="Hiyab">Hiyab</option>
                      </select>
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Date Taken</label>
                      <input
                        type="date"
                        className="form-control"
                        value={editData.dateTaken}
                        onChange={(e) => setEditData({ ...editData, dateTaken: e.target.value })}
                      />
                    </div>
                    <div className="modal-footer">
                      <button type="submit" className="btn btn-success">💾 Save Changes</button>
                      <button type="button" className="btn btn-secondary" onClick={() => setIsEditing(false)}>❌ Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <img
                      src={selectedPicture.url}
                      alt={selectedPicture.title}
                      className="img-fluid mb-3"
                    />
                    <p><strong>Category:</strong> {selectedPicture.category}</p>
                    <p><strong>Uploaded By:</strong> {selectedPicture.takenBy}</p>
                    <p><strong>Date:</strong> {selectedPicture.dateTaken}</p>
                  </>
                )}
              </div>

              {!isEditing && (
                <div className="modal-footer">
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = selectedPicture.url;
                      link.download = `${selectedPicture.title.replace(/\s+/g, '_')}.jpg`;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                  >
                    📥 Download
                  </button>

                  <button
                    className="btn btn-outline-warning"
                    onClick={() => {
                      console.log("Updating picture with data:", editData);

  setEditData({ ...selectedPicture }); // ✅ this is what enables editing
  setIsEditing(true);
}}

                  >
                    ✏️ Edit
                  </button>

                  <button
                    className="btn btn-outline-danger"
                    onClick={handleDelete}
                  >
                    🗑 Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManagePictures;
