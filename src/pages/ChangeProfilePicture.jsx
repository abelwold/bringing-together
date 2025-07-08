//import React from 'react';
import React, { useState } from 'react';
function ChangeProfilePicture() {
    const [profilePic, setProfilePic] = useState('/default-avatar.png'); // default path
  
    const handleUpload = (e) => {
      const file = e.target.files[0];
      if (file) {
        const previewUrl = URL.createObjectURL(file);
        setProfilePic(previewUrl);
        // Here you'd also upload to Firebase
      }
    };
  
    return (
      <div className="container">
        <h3 className="mb-4">Change Profile Picture</h3>
        <p>Current Picture:</p>
        <img src={profilePic} alt="Profile" width="120" height="120" className="rounded-circle mb-3" />
        <input type="file" className="form-control mb-3" onChange={handleUpload} />
        <button className="btn btn-primary">Upload</button>
      </div>
    );
  }
  
  export default ChangeProfilePicture;
  
  