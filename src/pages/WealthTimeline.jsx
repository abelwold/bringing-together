import {uploadsEnabled} from "../uploads";
import { records, memberId } from "../private";
// /pages/WealthTimeline.jsx
import React, { useEffect, useState } from 'react';
import { getFirestore, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { getStorage, ref, deleteObject, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '../firebase';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { useNavigate } from 'react-router-dom';

const WealthTimeline = () => {
  const db = getFirestore(app);
  const storage = getStorage(app);
  const navigate = useNavigate();

  const [assets, setAssets] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [ownershipFilter, setOwnershipFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [chartUrl, setChartUrl] = useState('');
  const [yearChartUrl, setYearChartUrl] = useState('');
  const [editAsset, setEditAsset] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showChartsOnly, setShowChartsOnly] = useState(false);
  const [newFile, setNewFile] = useState(null);

  const fetchAssets = async () => {
    const querySnapshot = await getDocs(records("familyAssets"));
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    data.sort((a, b) => parseInt(a.year) - parseInt(b.year));
    setAssets(data);
    setFiltered(data);
    generateCharts(data);
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  useEffect(() => {
    let data = [...assets];
    if (typeFilter !== 'all') data = data.filter(item => item.type === typeFilter);
    if (ownershipFilter !== 'all') data = data.filter(item => item.ownership === ownershipFilter);
    if (locationFilter !== 'all') data = data.filter(item => item.location === locationFilter);
    setFiltered(data);
  }, [typeFilter, ownershipFilter, locationFilter, assets]);

  const handleDelete = async (id, filePath) => {
    const confirmed = window.confirm("Are you sure you want to delete this asset?");
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, 'familyAssets', id));
      if (filePath) await deleteObject(ref(storage, filePath));
      fetchAssets();
      alert('Deleted successfully');
    } catch (err) {
      console.error(err);
      alert('Failed to delete');
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditAsset(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    try {
      const { id, filePath: oldFilePath, ...updatedData } = editAsset;
      if (newFile) {
        if (oldFilePath) await deleteObject(ref(storage, oldFilePath));
        const newPath = `private/${memberId()}/documents/${Date.now()}-${newFile.name}`;
        const storageRef = ref(storage, newPath);
        await uploadBytes(storageRef, newFile);
        const downloadUrl = await getDownloadURL(storageRef);
        updatedData.documentUrl = downloadUrl;
        updatedData.filePath = newPath;
      }
      await updateDoc(doc(db, 'familyAssets', id), updatedData);
      setShowEditModal(false);
      setNewFile(null);
      fetchAssets();
      alert('Updated successfully');
    } catch (error) {
      console.error(error);
      alert('Update failed');
    }
  };

  const generateCharts = (data) => {
    const typeTotals = {}, yearTotals = {};
    data.forEach(item => {
      const type = item.type || 'Unknown';
      const year = item.year || 'N/A';
      const value = parseFloat(item.value) || 0;
      typeTotals[type] = (typeTotals[type] || 0) + value;
      yearTotals[year] = (yearTotals[year] || 0) + value;
    });
    const typeChart = {
      type: 'bar',
      data: {
        labels: Object.keys(typeTotals),
        datasets: [{ label: 'Value by Type', data: Object.values(typeTotals), backgroundColor: 'rgba(54, 162, 235, 0.6)' }]
      }
    };
    const yearChart = {
      type: 'bar',
      data: {
        labels: Object.keys(yearTotals),
        datasets: [{ label: 'Value by Year', data: Object.values(yearTotals), backgroundColor: 'rgba(255, 99, 132, 0.6)' }]
      }
    };
    setChartUrl(`https://quickchart.io/chart?c=${encodeURIComponent(JSON.stringify(typeChart))}`);
    setYearChartUrl(`https://quickchart.io/chart?c=${encodeURIComponent(JSON.stringify(yearChart))}`);
  };

  const exportToCSV = () => {
    const header = ['Year', 'Type', 'Value', 'Currency', 'Ownership', 'Source', 'Status', 'Location', 'Note', 'Document URL'];
    const rows = assets.map(item => [
      item.year, item.type, item.value, item.currency, item.ownership, item.source,
      item.status, item.location, item.note, item.documentUrl || ''
    ]);
    const csvContent = [header, ...rows].map(row => row.map(field => `"${String(field || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'family_assets.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="page-body">
      <h3 className="mb-4 text-center">Family Wealth Timeline</h3>

      <div className="row mb-4">
        <div className="col-md-4">
          <label className="form-label">Filter by Type</label>
          <select className="form-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All</option>
            {[...new Set(assets.map(a => a.type))].map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Filter by Ownership</label>
          <select className="form-select" value={ownershipFilter} onChange={(e) => setOwnershipFilter(e.target.value)}>
            <option value="all">All</option>
            {[...new Set(assets.map(a => a.ownership))].map(owner => (
              <option key={owner} value={owner}>{owner}</option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Filter by Location</label>
          <select className="form-select" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
            <option value="all">All</option>
            {[...new Set(assets.map(a => a.location))].map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="text-center mb-3">
        <button onClick={() => setShowChartsOnly(prev => !prev)} className="btn btn-sm btn-outline-dark">
          {showChartsOnly ? 'Show List View' : 'Show Charts Only'}
        </button>
      </div>

      <div className="text-end mb-3 d-flex justify-content-end gap-2">
        <button onClick={() => navigate('/wealth/add')} className="btn btn-outline-success btn-sm">
          <i className="bi bi-plus-circle me-1"></i> Add Asset
        </button>
        <button onClick={exportToCSV} className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-download me-1"></i> Export CSV
        </button>
      </div>

      {!showChartsOnly && (
        <div className="d-flex overflow-auto gap-4 flex-nowrap mb-4">
          {filtered.map((item) => (
            <div key={item.id} className="card text-center flex-shrink-0 d-flex flex-column justify-content-between" style={{ width: '260px', minHeight: '380px' }}>
              <div className="card-body d-flex flex-column">
                <div>
                  <h6 className="card-title">{item.type} <span className="text-muted">({item.year})</span></h6>
                  <h5 className="text-primary">{item.currency} {item.value?.toLocaleString()}</h5>
                  <p className="mb-1"><strong>Location:</strong> {item.location}</p>
                  <p className="mb-1"><strong>Ownership:</strong> {item.ownership}</p>
                  <p className="mb-1"><strong>Source:</strong> {item.source}</p>
                  <p className="mb-1"><strong>Status:</strong> {item.status}</p>
                  {item.documentUrl && (
                    <div className="mb-1">
                      <strong>Document:</strong>{' '}
                      <a href={item.documentUrl} target="_blank" rel="noopener noreferrer">View</a>{' | '}
                      <a href={item.documentUrl} download>Download</a>
                    </div>
                  )}
                  <div className="small text-muted mt-2" style={{ maxHeight: '50px', overflowY: 'auto' }}>{item.note}</div>
                </div>
                <div className="d-flex justify-content-between mt-auto pt-3">
                  <button className="btn btn-sm btn-outline-primary" onClick={() => { setEditAsset(item); setShowEditModal(true); }}>
                    <i className="bi bi-pencil-square me-1"></i> Edit
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(item.id, item.filePath)}>
                    <i className="bi bi-trash me-1"></i> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="row g-3">
        {chartUrl && (
          <div className="col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <h6 className="card-title text-center">Value by Asset Type</h6>
                <img src={chartUrl} alt="Chart by Type" className="img-fluid" />
              </div>
            </div>
          </div>
        )}
        {yearChartUrl && (
          <div className="col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <h6 className="card-title text-center">Value by Year</h6>
                <img src={yearChartUrl} alt="Chart by Year" className="img-fluid" />
              </div>
            </div>
          </div>
        )}
      </div>

      {showEditModal && editAsset && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content p-4">
              <h5>Edit Asset</h5>
              <div className="row">
                {['type', 'year', 'value', 'currency', 'ownership', 'source', 'status', 'location', 'note'].map(field => (
                  <div className="col-md-6 mb-2" key={field}>
                    <input
                      name={field}
                      value={editAsset[field] || ''}
                      onChange={handleEditChange}
                      className="form-control"
                      placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                    />
                  </div>
                ))}
              </div>
              <div className="d-flex justify-content-end mt-3">
                <button className="btn btn-secondary me-2" onClick={() => setShowEditModal(false)}>Cancel</button>
                <button className="btn btn-success" onClick={handleUpdate}>Save Changes</button>
              </div>
              {editAsset.documentUrl && (
                <div className="mb-2">
                  <strong>Current Document:</strong>{' '}
                  <a href={editAsset.documentUrl} target="_blank" rel="noopener noreferrer">View</a>{' | '}
                  <a href={editAsset.documentUrl} download>Download</a>
                </div>
              )}
              <div className="mb-2">
                <label className="form-label">Replace Document (optional):</label>
                {uploadsEnabled ? <input type="file" accept="application/pdf,image/*" className="form-control" onChange={(e) => setNewFile(e.target.files[0])} /> : <small>Attachments are awaiting file storage setup.</small>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WealthTimeline;
