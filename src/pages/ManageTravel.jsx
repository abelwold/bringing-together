import {isoToContinent} from "../data/continents";
import countries from "../data/countries";
import { records } from "../private";
// Converted ManageTravel.jsx to Card-Based Layout with Pagination and Filters
import React, { useState, useEffect, useContext } from 'react';
import { Card, Row, Col, Button, Modal, Form, Pagination } from 'react-bootstrap';
import { getFirestore, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { AuthContext } from '../context/AuthContext';

function ManageTravel() {
  const { user } = useContext(AuthContext);
  const [travels, setTravels] = useState([]);
  const [continentFilter, setContinentFilter] = useState('All');
  const [personFilter, setPersonFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [editingTravel, setEditingTravel] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [sortOrder, setSortOrder] = useState('asc');

const getVisiblePages = () => {
  const pages = []

  if (totalPages <= 3) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i)
    }
    return pages
  }

  if (currentPage === 1) {
    return [1, 2, 3]
  }

  if (currentPage === totalPages) {
    return [totalPages - 2, totalPages - 1, totalPages]
  }

  return [currentPage - 1, currentPage, currentPage + 1]
}


  const db = getFirestore();

  useEffect(() => {
    const fetchTravels = async () => {
      try {
        const q = records("travels");
        const snapshot = await getDocs(q);
        const travelList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setTravels(travelList);
      } catch (err) {
        console.error('Error fetching travels:', err);
      }
    };

    if (user) fetchTravels();
  }, [user]);

  const applyFilters = (list) => {
    return list.filter(t =>
      (continentFilter === 'All' || (isoToContinent[t.countryCode]||t.continent) === continentFilter) &&
      (personFilter === 'All' || t.traveler === personFilter) &&
      (typeFilter === 'All' || t.type === typeFilter)
    );
  };

  const filtered = applyFilters(travels);

const sorted = filtered.sort((a, b) => {
  if (sortOrder === 'asc') return a.destination.localeCompare(b.destination);
  return b.destination.localeCompare(a.destination);
});
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = sorted.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  useEffect(()=>setCurrentPage(1),[continentFilter,personFilter,typeFilter]);
  useEffect(()=>setCurrentPage(page=>Math.min(page,totalPages||1)),[totalPages]);
  const handleDelete = async (id) => {
    if (window.confirm('Delete this travel record?')) {
      try {
        await deleteDoc(doc(db, 'travels', id));
        setTravels(prev => prev.filter(t => t.id !== id));
      } catch {
        alert('Could not delete the trip.');
      }
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const {id,...changes}=editForm;
      await updateDoc(doc(db,'travels',id),changes);
      setTravels(prev => prev.map(t => (t.id === editForm.id ? editForm : t)));
      setEditingTravel(null);
    } catch {
      alert('Could not save your changes.');
    }
  };

  return (
   <div className="page-body">
      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4">
        <h5 className="mb-0">Manage Travel</h5>
        <Form.Select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
  <option value="asc">Destination A-Z</option>
  <option value="desc">Destination Z-A</option>
</Form.Select>

        <div className="d-flex gap-2 flex-wrap">
          <Form.Select value={continentFilter} onChange={(e) => setContinentFilter(e.target.value)}>
            <option value="All">All Continents</option>
            <option value="Africa">Africa</option>
            <option value="Europe">Europe</option>
            <option value="Asia">Asia</option>
            <option value="North America">North America</option>
            <option value="South America">South America</option>
            <option value="Oceania">Oceania</option>
          </Form.Select>
          <Form.Select value={personFilter} onChange={(e) => setPersonFilter(e.target.value)}>
            <option value="All">All Travelers</option>
            {[...new Set(travels.map(t=>t.traveler).filter(Boolean))].map(name=><option key={name}>{name}</option>)}
          </Form.Select>
          <Form.Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="All">All Types</option>
            <option value="Vacation">Vacation</option>
            <option value="Business">Business</option>
            <option value="Visit">Visit</option>
            <option value="Other">Other</option>
          </Form.Select>
        </div>
      </div>

      <Row className="g-4">
        {currentItems.length === 0 ? (
          <p className="text-muted">No travel records found.</p>
        ) : (
          currentItems.map(t => (
            <Col md={6} lg={4} key={t.id}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <Card.Title className="d-flex justify-content-between align-items-start">
                    <span>{t.destination}</span>
                    <span className="badge bg-info">{t.countryCode}</span>
                  </Card.Title>
                  <Card.Text className="mb-2">
                    <strong>Traveler:</strong> {t.traveler}<br />
                    <strong>Type:</strong> {t.type}<br />
                    <strong>Date:</strong> {t.date}<br />
                    <strong>Visits:</strong> {t.visits ?? 1}<br />
                  </Card.Text>
                  <div className="text-truncate small mb-2" title={t.description}>{t.description}</div>
                  <div className="d-flex justify-content-end">
                    <Button variant="warning" size="sm" className="me-2" onClick={() => { setEditingTravel(t); setEditForm({ ...t }); }}>
                      <i className="bi bi-pencil-square"></i>
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(t.id)}>
                      <i className="bi bi-trash"></i>
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>

     {totalPages > 1 && (
  <Pagination className="mt-4 justify-content-center flex-wrap">

    <Pagination.Prev
      disabled={currentPage === 1}
      onClick={() => setCurrentPage(prev => prev - 1)}
    />

    {getVisiblePages().map(page => (
      <Pagination.Item
        key={page}
        active={page === currentPage}
        onClick={() => setCurrentPage(page)}
      >
        {page}
      </Pagination.Item>
    ))}

    <Pagination.Next
      disabled={currentPage === totalPages}
      onClick={() => setCurrentPage(prev => prev + 1)}
    />

  </Pagination>
)}


      {editingTravel && (
        <Modal show={true} onHide={() => setEditingTravel(null)} centered size="lg">
          <Form onSubmit={handleEditSubmit}>
            <Modal.Header closeButton>
              <Modal.Title>Edit Travel</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Destination</Form.Label>
                    <Form.Select required value={editForm.destination} onChange={e=>{
                      const country=countries.find(c=>c.name===e.target.value);
                      if(country)setEditForm({...editForm,destination:country.name,countryCode:country.code,continent:isoToContinent[country.code]||""});
                    }}>
                      {countries.map(c=><option key={c.code}>{c.name}</option>)}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Traveler</Form.Label>
                    <Form.Control required value={editForm.traveler || ""} onChange={e=>setEditForm({...editForm,traveler:e.target.value})}/>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Type</Form.Label>
                    <Form.Select value={editForm.type} onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}>
                      <option value="Vacation">Vacation</option>
                      <option value="Business">Business</option>
                      <option value="Visit">Visit</option>
                      <option value="Other">Other</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Date</Form.Label>
                    <Form.Control type="date" required value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Visits</Form.Label>
                    <Form.Control type="number" min="1" required value={editForm.visits ?? 1} onChange={(e) => setEditForm({ ...editForm, visits: e.target.value?Number(e.target.value):"" })} />
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Description</Form.Label>
                    <Form.Control as="textarea" rows={3} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
                  </Form.Group>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setEditingTravel(null)}>Cancel</Button>
              <Button type="submit" variant="success">Save Changes</Button>
            </Modal.Footer>
          </Form>
        </Modal>
      )}
    </div>
  );
}

export default ManageTravel;