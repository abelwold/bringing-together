import {releaseFile} from "../privateFiles";
import {uploadsEnabled} from "../uploads";
import { records, memberId } from "../private";
import React, { useEffect, useMemo, useState } from "react";
import { getFirestore, getDocs, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { app } from "../firebase";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Link } from "react-router-dom";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";

const db = getFirestore(app);
const storage = getStorage(app);

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#845EC2", "#D65DB1"];

const ViewFinance = () => {
  const [entries, setEntries] = useState([]);
  const [filtered, setFiltered] = useState([]);

  // Filters
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [currencyFilter, setCurrencyFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  // Sorting
  const [sortKey, setSortKey] = useState("date"); // date | amount
  const [sortDir, setSortDir] = useState("desc"); // asc | desc

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Edit modal
  const [showModal, setShowModal] = useState(false);
  const [editEntry, setEditEntry] = useState(null);
  const [fileInput, setFileInput] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await getDocs(records("incomeExpenses"));
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

      setEntries(data);
      setFiltered(data);
    };

    fetchData();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(entries.map((e) => e.category).filter(Boolean));
    return ["all", ...Array.from(set).sort()];
  }, [entries]);

  const currencies = useMemo(() => {
    const set = new Set(entries.map((e) => e.currency).filter(Boolean));
    return ["all", ...Array.from(set).sort()];
  }, [entries]);

  // Apply filters + sorting
  useEffect(() => {
    const q = search.trim().toLowerCase();

    const next = entries
      .filter((e) => {
        const matchesType = filterType === "all" || e.type === filterType;
        const matchesCategory = categoryFilter === "all" || e.category === categoryFilter;
        const matchesCurrency = currencyFilter === "all" || e.currency === currencyFilter;

        const matchesSearch =
          !q ||
          (e.note || "").toLowerCase().includes(q) ||
          (e.category || "").toLowerCase().includes(q) ||
          (e.type || "").toLowerCase().includes(q) ||
          String(e.amount ?? "").toLowerCase().includes(q);

        const entryDate = e.date ? new Date(e.date) : null;
        const fromOk = !dateFrom || (entryDate && entryDate >= new Date(dateFrom));
        const toOk = !dateTo || (entryDate && entryDate <= new Date(dateTo));

        const amount = Number(e.amount || 0);
        const minOk = minAmount === "" || amount >= Number(minAmount);
        const maxOk = maxAmount === "" || amount <= Number(maxAmount);

        return matchesType && matchesCategory && matchesCurrency && matchesSearch && fromOk && toOk && minOk && maxOk;
      })
      .sort((a, b) => {
        const dir = sortDir === "asc" ? 1 : -1;

        if (sortKey === "amount") {
          const av = Number(a.amount || 0);
          const bv = Number(b.amount || 0);
          return (av - bv) * dir;
        }

        // date
        const ad = a.date ? new Date(a.date).getTime() : 0;
        const bd = b.date ? new Date(b.date).getTime() : 0;
        return (ad - bd) * dir;
      });

    setFiltered(next);
    setCurrentPage(1);
  }, [
    entries,
    search,
    filterType,
    categoryFilter,
    currencyFilter,
    dateFrom,
    dateTo,
    minAmount,
    maxAmount,
    sortKey,
    sortDir,
  ]);

  // Pagination derived
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirst, indexOfLast);

  const getVisiblePages = () => {
    if (totalPages <= 3) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage === 1) return [1, 2, 3];
    if (currentPage === totalPages) return [totalPages - 2, totalPages - 1, totalPages];
    return [currentPage - 1, currentPage, currentPage + 1];
  };

  const groupByCategory = () => {
    const result = {};
    filtered.forEach((entry) => {
      const key = entry.category || "Uncategorized";
      result[key] = (result[key] || 0) + Number(entry.amount || 0);
    });
    return Object.entries(result).map(([name, value]) => ({ name, value }));
  };

  const groupByMonth = () => {
    const result = {};
    filtered.forEach((entry) => {
      const month = entry.date?.slice(0, 7) || "Unknown";
      result[month] = (result[month] || 0) + Number(entry.amount || 0);
    });
    return Object.entries(result).map(([month, total]) => ({ month, total }));
  };

  const toggleSort = (key) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("desc");
      return;
    }
    setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const handleDelete = (id,attachment) => {
    const ConfirmToast = () => (
      <div>
        <div className="mb-2">Are you sure you want to delete this entry?</div>
        <div className="d-flex justify-content-end">
          <button
            className="btn btn-sm btn-danger me-2"
            onClick={async () => {
              try{await deleteDoc(doc(db, "incomeExpenses", id));}catch{toast.error("Could not delete the record.");return;}
            await releaseFile('incomeExpenses','attachmentUrl','financeReceipts',attachment);
              setEntries((prev) => prev.filter((e) => e.id !== id));
              toast.dismiss();
              toast.success("Entry deleted successfully!");
            }}
          >
            Yes
          </button>
          <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss()}>
            No
          </button>
        </div>
      </div>
    );

    toast.info(<ConfirmToast />, {
      autoClose: false,
      closeOnClick: false,
      closeButton: false,
      position: "top-center",
    });
  };

  const handleEditClick = (entry) => {
    setEditEntry({ ...entry });
    setFileInput(null);
    setShowModal(true);
  };

  const handleEditSave = async () => {
    try {
      const refDoc = doc(db, "incomeExpenses", editEntry.id);
      const updateData = {...editEntry};
      delete updateData.id;
      if(!updateData.date||!Number.isFinite(updateData.amount)||updateData.amount<=0)return toast.error("Enter a date and a positive amount.");

      if (fileInput) {
        const sRef = storageRef(storage, `private/${memberId()}/financeReceipts/${Date.now()}-${fileInput.name}`);
        await uploadBytes(sRef, fileInput);
        const url = await getDownloadURL(sRef);
        updateData.attachmentUrl = url;
      }

      await updateDoc(refDoc, updateData);
      if(fileInput)await releaseFile('incomeExpenses','attachmentUrl','financeReceipts',editEntry.attachmentUrl);

      setEntries((prev) => prev.map((e) => (e.id === editEntry.id ? { ...e, ...updateData } : e)));
      setShowModal(false);
      toast.success("Entry updated successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Update failed");
    }
  };

  return (
    <div className="page-body">
      <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-3">
        <div>
          <h3 className="mb-1">Finance Overview</h3>
          <div className="text-muted small">
            Showing <strong>{filtered.length}</strong> of <strong>{entries.length}</strong> entries
          </div>
        </div>

        <div className="d-flex gap-2">
          <Link to="/" className="btn btn-outline-secondary btn-sm">
            Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex flex-wrap gap-2 align-items-end justify-content-between">
            <div style={{ minWidth: 220 }} className="flex-grow-1">
              <label className="form-label small text-muted">Search</label>
              <input
                className="form-control"
                placeholder="Search note, category, type, amount"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ minWidth: 160 }}>
              <label className="form-label small text-muted">Type</label>
              <select className="form-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="all">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div style={{ minWidth: 180 }}>
              <label className="form-label small text-muted">Category</label>
              <select
                className="form-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "All categories" : c}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ minWidth: 150 }}>
              <label className="form-label small text-muted">Currency</label>
              <select
                className="form-select"
                value={currencyFilter}
                onChange={(e) => setCurrencyFilter(e.target.value)}
              >
                {currencies.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "All" : c}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ minWidth: 150 }}>
              <label className="form-label small text-muted">From</label>
              <input className="form-control" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>

            <div style={{ minWidth: 150 }}>
              <label className="form-label small text-muted">To</label>
              <input className="form-control" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>

            <div style={{ minWidth: 130 }}>
              <label className="form-label small text-muted">Min</label>
              <input className="form-control" type="number" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} />
            </div>

            <div style={{ minWidth: 130 }}>
              <label className="form-label small text-muted">Max</label>
              <input className="form-control" type="number" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} />
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilterType("all");
                  setCategoryFilter("all");
                  setCurrencyFilter("all");
                  setDateFrom("");
                  setDateTo("");
                  setMinAmount("");
                  setMaxAmount("");
                }}
              >
                Clear
              </button>
            </div>
          </div>

          {/* Sorting */}
          <div className="d-flex flex-wrap gap-2 mt-3">
            <button className="btn btn-sm btn-outline-dark" type="button" onClick={() => toggleSort("date")}>
              Sort by Date {sortKey === "date" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </button>
            <button className="btn btn-sm btn-outline-dark" type="button" onClick={() => toggleSort("amount")}>
              Sort by Amount {sortKey === "amount" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive mb-3">
        <table className="table align-middle table-hover">
          <thead>
            <tr>
              <th style={{ whiteSpace: "nowrap" }}>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th style={{ whiteSpace: "nowrap" }}>Amount</th>
              <th>Currency</th>
              <th style={{ minWidth: 220 }}>Note</th>
              <th>Attachment</th>
              <th style={{ whiteSpace: "nowrap" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length ? (
              currentItems.map((entry) => (
                <tr key={entry.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{entry.date || "-"}</td>
                  <td className="text-capitalize">{entry.type || "-"}</td>
                  <td>{entry.category || "Uncategorized"}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{Number(entry.amount || 0).toLocaleString()}</td>
                  <td>{entry.currency || "-"}</td>
                  <td className="text-truncate" style={{ maxWidth: 220 }}>
                    {entry.note ? entry.note : <span className="text-muted">No note</span>}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {entry.attachmentUrl ? (
                      <>
                        <a href={entry.attachmentUrl} target="_blank" rel="noopener noreferrer">
                          View
                        </a>{" "}
                        |{" "}
                        <a href={entry.attachmentUrl} download>
                          Download
                        </a>
                      </>
                    ) : (
                      <span className="text-muted">None</span>
                    )}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEditClick(entry)}>
                      Edit
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(entry.id,entry.attachmentUrl)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center text-muted py-4">
                  No matching entries found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination (3 pages only) */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center">
          <nav>
            <ul className="pagination flex-wrap">
              <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>
                  Prev
                </button>
              </li>

              {getVisiblePages().map((p) => (
                <li key={p} className={`page-item ${p === currentPage ? "active" : ""}`}>
                  <button className="page-link" onClick={() => setCurrentPage(p)}>
                    {p}
                  </button>
                </li>
              ))}

              <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* Charts */}
      <div className="row g-4 mt-2">
        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm p-3">
            <h6 className="mb-3">Breakdown by Category</h6>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={groupByCategory()} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} label>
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

        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm p-3">
            <h6 className="mb-3">Monthly Totals</h6>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={groupByMonth()}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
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
                  value={editEntry.date || ""}
                  onChange={(e) => setEditEntry({ ...editEntry, date: e.target.value })}
                />
              </div>

              <div className="mb-2">
                <label className="form-label">Type</label>
                <select
                  className="form-select"
                  value={editEntry.type || "expense"}
                  onChange={(e) => setEditEntry({ ...editEntry, type: e.target.value })}
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div className="mb-2">
                <label className="form-label">Category</label>
                <input
                  className="form-control"
                  value={editEntry.category || ""}
                  onChange={(e) => setEditEntry({ ...editEntry, category: e.target.value })}
                />
              </div>

              <div className="mb-2">
                <label className="form-label">Amount</label>
                <input
                  className="form-control"
                  type="number"
                  value={editEntry.amount ?? 0}
                  onChange={(e) => setEditEntry({ ...editEntry, amount: Number(e.target.value) })}
                />
              </div>

              <div className="mb-2">
                <label className="form-label">Currency</label>
                <input
                  className="form-control"
                  value={editEntry.currency || ""}
                  onChange={(e) => setEditEntry({ ...editEntry, currency: e.target.value })}
                />
              </div>

              <div className="mb-2">
                <label className="form-label">Note</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={editEntry.note || ""}
                  onChange={(e) => setEditEntry({ ...editEntry, note: e.target.value })}
                />
              </div>

              {editEntry.attachmentUrl && (
                <div className="mb-2">
                  <label className="form-label">Current Attachment</label>
                  <div>
                    <a href={editEntry.attachmentUrl} target="_blank" rel="noopener noreferrer">
                      View
                    </a>{" "}
                    |{" "}
                    <a href={editEntry.attachmentUrl} download>
                      Download
                    </a>
                  </div>
                </div>
              )}

              <div className="mb-2">
                <label className="form-label">Replace File (optional)</label>
                {uploadsEnabled ? <input
                  type="file"
                  className="form-control"
                  accept="image/*,application/pdf"
                  onChange={(e) => setFileInput(e.target.files?.[0] || null)}
                /> : <small>Attachments are awaiting file storage setup.</small>}
              </div>
            </form>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditSave}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>


    </div>
  );
};

export default ViewFinance;
