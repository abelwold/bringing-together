import {useMemberNames} from "../useMemberNames";
import { memberId } from "../private";
import React, { useState } from "react";
import {
  getFirestore,
  collection,
  addDoc,
  Timestamp
} from "firebase/firestore";
import { app } from "../firebase";





export default function AddResidence() {
  const people=useMemberNames();
  const [form, setForm] = useState({
    members: [],
    familyActivities: [],
    location: "",
    from: "",
    to: "",
    description: "",
    childrenSchooling: []
  });

  const [newChild, setNewChild] = useState({ name: "", school: "" });
  const [newActivity, setNewActivity] = useState({ name: "", activity: "" });
const removeChild = (index) => {
  setForm((prev) => ({
    ...prev,
    childrenSchooling: prev.childrenSchooling.filter((_, i) => i !== index)
  }));
};

const removeActivity = (index) => {
  setForm((prev) => ({
    ...prev,
    familyActivities: prev.familyActivities.filter((_, i) => i !== index)
  }));
};



  const db = getFirestore(app);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleMember = (name) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(name)
        ? prev.members.filter((m) => m !== name)
        : [...prev.members, name]
    }));
  };

  const addChild = () => {
    if (newChild.name && newChild.school) {
      setForm((prev) => ({
        ...prev,
        childrenSchooling: [...prev.childrenSchooling, newChild]
      }));
      setNewChild({ name: "", school: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!form.location.trim() || (form.to && form.from>form.to))return alert("Check the location and date range.");
    try {
      await addDoc(collection(db, "residences"), {
        ownerId: memberId(),
        ...form,
        createdAt: Timestamp.now()
      });
      alert("Residence entry saved ✅");
      setForm({
        members: [],
        location: "",
        from: "",
        to: "",
        description: "",
        childrenSchooling: [],
        familyActivities: []
      });
    } catch (err) {
      console.error("Error adding residence:", err);
      alert("Failed to save");
    }
  };

  return (
    <div className="page-body">

      <h5>Add Residence Record</h5>
      <form onSubmit={handleSubmit} className="mt-3">
        <div className="mb-3">
          <label className="form-label">Who lived here?</label>
          <div className="d-flex flex-wrap gap-2">
            {people.map((name) => (
              <button
                type="button"
                key={name}
                className={`btn btn-sm ${
                  form.members.includes(name)
                    ? "btn-primary"
                    : "btn-outline-primary"
                }`}
                onClick={() => toggleMember(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Location</label>
          <input
            className="form-control"
            name="location"
            value={form.location}
            onChange={handleChange}
            required
          />
        </div>

        <div className="row g-2 mb-3">
          <div className="col">
            <label className="form-label">From</label>
            <input
              type="date"
              className="form-control"
              name="from"
              value={form.from}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col">
            <label className="form-label">To (leave blank if current)</label>
            <input
              type="date"
              className="form-control"
              name="to"
              value={form.to}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className="form-control"
            rows={2}
            value={form.description}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3 border rounded p-3">
  <label className="form-label">Children Schooling</label>
  <div className="row g-2 align-items-end mb-2">
    <div className="col">
      <input
        type="text"
        placeholder="Child Name"
        className="form-control"
        value={newChild.name}
        onChange={(e) =>
          setNewChild((prev) => ({ ...prev, name: e.target.value }))
        }
      />
    </div>
    <div className="col">
      <input
        type="text"
        placeholder="School Name"
        className="form-control"
        value={newChild.school}
        onChange={(e) =>
          setNewChild((prev) => ({ ...prev, school: e.target.value }))
        }
      />
    </div>
    <div className="col-auto">
      <button
        type="button"
        className="btn btn-secondary"
        onClick={addChild}
      >
        Add
      </button>
    </div>
  </div>

 <ul className="small ps-3 mb-0">
  {form.childrenSchooling.map((c, i) => (
    <li key={i} className="d-flex justify-content-between align-items-center">
      <span>
        🎓 {c.name} attended <em>{c.school}</em>
      </span>
      <button
        type="button"
        className="btn btn-sm btn-outline-danger"
        onClick={() => removeChild(i)}
      >
        ❌
      </button>
    </li>
  ))}
</ul>

</div>


        <div className="mb-3 border rounded p-3">
  <label className="form-label">Family Activities During This Time</label>
  <div className="row g-2 align-items-end mb-2">
    <div className="col">
      <input
        type="text"
        placeholder="Family Member Name"
        className="form-control"
        value={newActivity.name}
        onChange={(e) =>
          setNewActivity((prev) => ({ ...prev, name: e.target.value }))
        }
      />
    </div>
    <div className="col">
      <input
        type="text"
        placeholder="What they were doing"
        className="form-control"
        value={newActivity.activity}
        onChange={(e) =>
          setNewActivity((prev) => ({ ...prev, activity: e.target.value }))
        }
      />
    </div>
    <div className="col-auto">
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
          if (newActivity.name && newActivity.activity) {
            setForm((prev) => ({
              ...prev,
              familyActivities: [...prev.familyActivities, newActivity]
            }));
            setNewActivity({ name: "", activity: "" });
          }
        }}
      >
        Add
      </button>
    </div>
  </div>

 <ul className="small ps-3 mb-0">
  {form.familyActivities.map((fa, i) => (
    <li key={i} className="d-flex justify-content-between align-items-center">
      <span>👨‍👩‍👧 {fa.name} – <em>{fa.activity}</em></span>
      <button
        type="button"
        className="btn btn-sm btn-outline-danger"
        onClick={() => removeActivity(i)}
      >
        ❌
      </button>
    </li>
  ))}
</ul>

</div>


        <button className="btn btn-success" type="submit">
          Save Residence
        </button>
      </form>
    </div>
  );
}
