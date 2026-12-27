import {uploadsEnabled} from "../uploads";
import React, { useState } from "react";
import { getAuth, updateProfile } from "firebase/auth";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getFirestore, doc, setDoc } from "firebase/firestore";

function ChangeProfilePicture() {
  const auth = getAuth();
  const user = auth.currentUser;

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(user?.photoURL || "/default-avatar.png");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleChoose = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;

    setFile(f);
    setPreview(URL.createObjectURL(f));
    setMsg("");
  };

  const handleUpload = async () => {
    if (!user) {
      setMsg("You must be logged in.");
      return;
    }
    if (!file) {
      setMsg("Choose an image first.");
      return;
    }

    try {
      setLoading(true);

      const storage = getStorage();
      const db = getFirestore();

      const path = `profilePhotos/${user.uid}/avatar_${Date.now()}_${file.name}`;
      const storageRef = ref(storage, path);

      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      await updateProfile(user, { photoURL: url });

      await setDoc(
        doc(db, "users", user.uid),
        { photoURL: url, updatedAt: new Date() },
        { merge: true }
      );

      setPreview(url);
      setMsg("Profile picture updated.");
    }  catch (err) {
  console.error("Upload error:", err);
  alert(err?.message || String(err));
}
finally {
      setLoading(false);
    }
  };

  if (!uploadsEnabled) return <section className="container py-5"><h2>File uploads are unavailable</h2><p>Family file storage is awaiting setup.</p><a href="/">Back to dashboard</a></section>;
  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <h3 className="mb-2">Change Profile Picture</h3>
      <div className="text-muted mb-3">Upload a new avatar</div>

      <div className="d-flex align-items-center gap-3 mb-3">
        <img
          src={preview}
          alt="Profile"
          width="96"
          height="96"
          className="rounded-circle border"
          style={{ objectFit: "cover" }}
        />
        <div className="flex-grow-1">
          <input type="file" className="form-control" accept="image/*" onChange={handleChoose} />
          <div className="text-muted small mt-2">
            PNG or JPG recommended
          </div>
        </div>
      </div>

      {msg ? <div className="alert alert-info py-2">{msg}</div> : null}

      <button className="btn btn-primary w-100" onClick={handleUpload} disabled={loading}>
        {loading ? "Uploading..." : "Upload"}
      </button>
    </div>
  );
}

export default ChangeProfilePicture;
