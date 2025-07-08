// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyAxkjscs4U9_kx6EkXITwmI0a3IM9Hi588",
    authDomain: "bringtogether-f5014.firebaseapp.com",
    projectId: "bringtogether-f5014",
    storageBucket: "bringtogether-f5014.firebasestorage.app",
    messagingSenderId: "907396873603",
    appId: "1:907396873603:web:f4111000719fc3ba700ab6",
    measurementId: "G-5W1RYJ3DLE"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage};
