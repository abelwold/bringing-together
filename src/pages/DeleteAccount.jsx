import React from 'react';
function DeleteAccount() {
    const handleDelete = () => {
      const confirmDelete = window.confirm("Are you sure you want to delete your account? This cannot be undone.");
      if (confirmDelete) {
        alert("Account deleted (mock only).");
      }
    };
  
    return (
      <div className="container">
        <h3 className="mb-4 text-danger">Delete Account</h3>
        <p>Warning: This will permanently delete your account and all data.</p>
        <button className="btn btn-danger" onClick={handleDelete}>Delete My Account</button>
      </div>
    );
  }
  export default DeleteAccount;
  