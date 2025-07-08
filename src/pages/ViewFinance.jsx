import React, { useEffect, useState } from 'react';
import { getFirestore, collection, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { app } from '../firebase';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { getAuth } from 'firebase/auth';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';


const db = getFirestore(app);
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#845EC2', '#D65DB1'];

const ViewFinance = () => {
  const [entries, setEntries] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [filtered, setFiltered] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editEntry, setEditEntry] = useState(null);
  const storage = getStorage(app);
const [fileInput, setFileInput] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await getDocs(collection(db, 'incomeExpenses'));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEntries(data);
      setFiltered(data);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (filterType === 'all') setFiltered(entries);
    else setFiltered(entries.filter(e => e.type === filterType));
  }, [filterType, entries]);

  const groupByCategory = () => {
    const result = {};
    filtered.forEach(entry => {
      result[entry.category] = (result[entry.category] || 0) + entry.amount;
    });
    return Object.entries(result).map(([name, value]) => ({ name, value }));
  };

  const groupByMonth = () => {
    const result = {};
    filtered.forEach(entry => {
      const month = entry.date?.slice(0, 7);
      result[month] = (result[month] || 0) + entry.amount;
    });
    return Object.entries(result).map(([month, total]) => ({ month, total }));
  };

 const handleDelete = (id) => {
  const ConfirmToast = () => (
    <div>
      <div className="mb-2">Are you sure you want to delete this entry?</div>
      <div className="d-flex justify-content-end">
        <button className="btn btn-sm btn-danger me-2" onClick={async () => {
          await deleteDoc(doc(db, 'incomeExpenses', id));
          setEntries(prev => prev.filter(e => e.id !== id));
          toast.dismiss(); // close toast
          toast.success('Entry deleted successfully!');
        }}>Yes</button>
        <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss()}>No</button>
      </div>
    </div>
  );

  toast.info(<ConfirmToast />, {
    autoClose: false,
    closeOnClick: false,
    closeButton: false,
    position: 'top-center'
  });
};


  const handleEditClick = (entry) => {
    setEditEntry(entry);
    setShowModal(true);
  };

  const handleEditSubmit = async () => {
    const ref = doc(db, 'incomeExpenses', editEntry.id);
    const { id, ...data } = editEntry;
    await updateDoc(ref, data);
    setEntries(prev => prev.map(e => e.id === id ? editEntry : e));
    setShowModal(false);
  };

  return (
    <div className="container py-4">
      <h3 className="mb-3 d-flex justify-content-between align-items-center">
        Finance Overview
        <Link to="/" className="btn btn-outline-secondary btn-sm">← Back to Dashboard</Link>
      </h3>

      <div className="mb-4">
        <label className="form-label">Filter by Type:</label>
        <select className="form-select w-auto" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      <div className="table-responsive mb-4">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Currency</th>
              <th>Note</th>
              <th>Attachment</th>

              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(entry => (
              <tr key={entry.id}>
                <td>{entry.date}</td>
                <td>{entry.type}</td>
                <td>{entry.category}</td>
                <td>{entry.amount.toLocaleString()}</td>
                <td>{entry.currency}</td>
                <td>{entry.note}</td>
                <td>
  {entry.attachmentUrl ? (
    <>
      <a href={entry.attachmentUrl} target="_blank" rel="noopener noreferrer">View</a> |{' '}
      <a href={entry.attachmentUrl} download>Download</a>
    </>
  ) : (
    <span className="text-muted">—</span>
  )}
</td>

                <td>
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEditClick(entry)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(entry.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card p-3">
            <h6>Breakdown by Category</h6>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={groupByCategory()}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {groupByCategory().map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card p-3">
            <h6>Monthly Totals</h6>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={groupByMonth()}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

     <Modal show={showModal} onHide={() => setShowModal(false)}>
  <Modal.Header closeButton>
    <Modal.Title>Edit Entry</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {editEntry && (
      <form>
        <div className="mb-2">
          <label className="form-label">Date</label>
          <input
            className="form-control"
            type="date"
            value={editEntry.date}
            onChange={(e) => setEditEntry({ ...editEntry, date: e.target.value })}
          />
        </div>

        <div className="mb-2">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={editEntry.category}
            onChange={(e) => setEditEntry({ ...editEntry, category: e.target.value })}
          >
            <option value="">Select</option>
            <option value="Salary">Salary</option>
            <option value="Rent">Rent</option>
            <option value="Groceries">Groceries</option>
            <option value="Utilities">Utilities</option>
            <option value="Investment">Investment</option>
            <option value="Food">Food</option>
            <option value="Shopping">Shopping</option>
            <option value="Medical">Medical</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="mb-2">
          <label className="form-label">Amount</label>
          <input
            className="form-control"
            type="number"
            value={editEntry.amount}
            onChange={(e) => setEditEntry({ ...editEntry, amount: Number(e.target.value) })}
          />
        </div>

        <div className="mb-2">
          <label className="form-label">Currency</label>
          <input
            className="form-control"
            value={editEntry.currency}
            onChange={(e) => setEditEntry({ ...editEntry, currency: e.target.value })}
          />
        </div>

        <div className="mb-2">
          <label className="form-label">Note</label>
          <textarea
            className="form-control"
            rows="2"
            value={editEntry.note}
            onChange={(e) => setEditEntry({ ...editEntry, note: e.target.value })}
          />
        </div>

        {editEntry.attachmentUrl && (
          <div className="mb-2">
            <label className="form-label">Current Attachment</label>
            <div>
              <a href={editEntry.attachmentUrl} target="_blank" rel="noopener noreferrer">View</a> |{' '}
              <a href={editEntry.attachmentUrl} download>Download</a>
            </div>
          </div>
        )}

        <div className="mb-2">
          <label className="form-label">Replace File (optional)</label>
          <input
            type="file"
            className="form-control"
            accept="image/*,application/pdf"
            onChange={(e) => setFileInput(e.target.files[0])}
          />
        </div>
      </form>
    )}
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
    <Button
      variant="primary"
      onClick={async () => {
        try {
          const refDoc = doc(db, 'incomeExpenses', editEntry.id);
          const { id, ...updateData } = editEntry;

          if (fileInput) {
            const storageRef = ref(storage, `financeReceipts/${Date.now()}-${fileInput.name}`);
            await uploadBytes(storageRef, fileInput);
            const downloadUrl = await getDownloadURL(storageRef);
            updateData.attachmentUrl = downloadUrl;
          }

          await updateDoc(refDoc, updateData);
          setEntries(prev => prev.map(e => e.id === editEntry.id ? { ...editEntry, ...updateData } : e));
          setShowModal(false);
          toast.success('Entry updated successfully!');
        } catch (err) {
          console.error(err);
          toast.error('Update failed');
        }
      }}
    >
      Save Changes
    </Button>
  </Modal.Footer>
</Modal>

      <ToastContainer />

    </div>
  );
};

export default ViewFinance;
