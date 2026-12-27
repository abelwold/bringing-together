import {releaseFile} from "../privateFiles";
import {useMemberNames} from "../useMemberNames";
import {uploadsEnabled} from "../uploads";
import { records, memberId } from "../private";
import React, { useState, useEffect } from 'react';
import { Button, Form, Card, Row, Col, Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getFirestore, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '../firebase';

const db = getFirestore(app);
const storage = getStorage(app);

const categories = ['ID', 'Certificate', 'Resume', 'Official', 'Other'];


function ManageDocuments() {
  const people=useMemberNames();
  const [documents, setDocuments] = useState([]);
  const [filteredDocs, setFilteredDocs] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [newFile, setNewFile] = useState(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      const snapshot = await getDocs(records("documents"));
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDocuments(docs);
      setFilteredDocs(docs);
    };
    fetchDocuments();
  }, []);

  useEffect(() => {
    let docs = [...documents];
    if (selectedCategory) docs = docs.filter(doc => doc.category === selectedCategory);
    if (search) docs = docs.filter(doc => doc.title.toLowerCase().includes(search.toLowerCase()));
    setFilteredDocs(docs);
  }, [search, selectedCategory, documents]);

  const handleDelete = (id,attachment) => {
    const ConfirmToast = () => (
      <div>
        <div>Are you sure you want to delete this document?</div>
        <div className="mt-2 d-flex justify-content-end">
          <button className="btn btn-sm btn-danger me-2" onClick={async () => {
            try{await deleteDoc(doc(db, 'documents', id));}catch{toast.error("Could not delete the record.");return;}
            await releaseFile('documents','fileUrl','documents',attachment);
            setDocuments(prev => prev.filter(doc => doc.id !== id));
            toast.dismiss();
            toast.success('Document deleted!');
          }}>Yes</button>
          <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss()}>Cancel</button>
        </div>
      </div>
    );
    toast.info(<ConfirmToast />, { autoClose: false, closeButton: false, position: 'top-center' });
  };

  const handleEdit = (doc) => {
    setEditData(doc);
    setNewFile(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      const ref = doc(db, 'documents', editData.id);
      const updatedData = { ...editData };
      if(!updatedData.title.trim())return toast.error("Enter a document title.");

      if (newFile && newFile.type === 'application/pdf') {
        const fileRef = storageRef(storage, `private/${memberId()}/documents/${Date.now()}-${newFile.name}`);
        await uploadBytes(fileRef, newFile);
        const fileUrl = await getDownloadURL(fileRef);
        updatedData.fileUrl = fileUrl;
        updatedData.fileName = newFile.name;
      }

      delete updatedData.id;
      await updateDoc(ref, updatedData);
      if(newFile)await releaseFile('documents','fileUrl','documents',editData.fileUrl);
      setDocuments(prev => prev.map(doc => doc.id === editData.id ? { ...doc, ...updatedData } : doc));
      setShowModal(false);
      toast.success('Document updated successfully!');
    } catch (err) {
      console.error(err);
      toast.error('Update failed');
    }
  };

  return (
    <div className="page-body">
      <h3 className="mb-4">Manage Documents</h3>

      <Row className="mb-3">
        <Col md={6}>
          <Form.Control type="text" placeholder="Search by title..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </Col>
        <Col md={6}>
          <Form.Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
          </Form.Select>
        </Col>
      </Row>

      <Row>
        {filteredDocs.length === 0 ? <p>No documents found.</p> : filteredDocs.map(doc => (
          <Col md={6} lg={4} className="mb-4" key={doc.id}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <Card.Title className="d-flex justify-content-between align-items-start">
                  <span>{doc.title}</span>
                  <span className="badge bg-secondary">{doc.category}</span>
                </Card.Title>
                <Card.Text className="mb-2 small text-muted">
                  <strong>Issued:</strong> {doc.locationIssued || '-'}<br />
                  <strong>By:</strong> {doc.issuingAuthority || '-'}<br />
                  <strong>Uploaded:</strong> {doc.uploadedBy} → {doc.belongsTo}
                </Card.Text>
                <div className="text-truncate small mb-2" title={doc.description}>{doc.description}</div>
                <div className="d-flex justify-content-between align-items-center">
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">View</a>
                  <div>
                    <Button size="sm" variant="warning" className="me-2" onClick={() => handleEdit(doc)}>
                      <i className="bi bi-pencil" />
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(doc.id,doc.fileUrl)}>
                      <i className="bi bi-trash" />
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Document</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editData && (
            <Form>
              <Form.Group className="mb-2">
                <Form.Label>Title</Form.Label>
                <Form.Control value={editData.title} onChange={(e) => setEditData({ ...editData, title: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Category</Form.Label>
                <Form.Select value={editData.category} onChange={(e) => setEditData({ ...editData, category: e.target.value })}>
                  {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Uploaded By</Form.Label>
                <Form.Select value={editData.uploadedBy} onChange={(e) => setEditData({ ...editData, uploadedBy: e.target.value })}>
                  {people.map((p, i) => <option key={i} value={p}>{p}</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Belongs To</Form.Label>
                <Form.Select value={editData.belongsTo} onChange={(e) => setEditData({ ...editData, belongsTo: e.target.value })}>
                  {people.map((p, i) => <option key={i} value={p}>{p}</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Date Uploaded</Form.Label>
                <Form.Control type="date" value={editData.dateUploaded} onChange={(e) => setEditData({ ...editData, dateUploaded: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Expiration Date</Form.Label>
                <Form.Control type="date" value={editData.expirationDate || ''} onChange={(e) => setEditData({ ...editData, expirationDate: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Issuing Authority</Form.Label>
                <Form.Control value={editData.issuingAuthority} onChange={(e) => setEditData({ ...editData, issuingAuthority: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Location Issued</Form.Label>
                <Form.Control value={editData.locationIssued} onChange={(e) => setEditData({ ...editData, locationIssued: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Description</Form.Label>
                <Form.Control as="textarea" rows={3} value={editData.description} onChange={(e) => setEditData({ ...editData, description: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Replace PDF (optional)</Form.Label>
                {uploadsEnabled ? <Form.Control type="file" accept="application/pdf" onChange={(e) => setNewFile(e.target.files[0])} /> : <small>Attachments are awaiting file storage setup.</small>}
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button variant="success" onClick={handleSave}>Save Changes</Button>
        </Modal.Footer>
      </Modal>


    </div>
  );
}

export default ManageDocuments;
