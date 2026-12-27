// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  "projectId": "bringing-together-family-a72d",
  "appId": "1:556076915037:web:f3bed3fa6a3efc279070b4",
  "storageBucket": "bringing-together-family-a72d.firebasestorage.app",
  "apiKey": "AIzaSyDj4ZzAVWdcpGxRY7ye431S3R6avcE_2xk",
  "authDomain": "bringing-together-family-a72d.firebaseapp.com",
  "messagingSenderId": "556076915037"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage};
