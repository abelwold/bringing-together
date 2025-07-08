import React, { useState } from 'react';

function ChangeProfileName() {
  const [name, setName] = useState('John Doe'); // Example current name

  const handleChange = () => {
    alert(`Name updated to: ${name}`);
    // Add Firebase update logic here
  };

  return (
    <div className="container">
      <h3 className="mb-4">Change Profile Name</h3>
      <p>Current Name: <strong>{name}</strong></p>
      <input
        type="text"
        className="form-control mb-2"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button className="btn btn-info" onClick={handleChange}>Update Name</button>
    </div>
  );
}

export default ChangeProfileName;
