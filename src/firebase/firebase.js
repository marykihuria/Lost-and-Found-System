// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAKY6t_anod3p-JYN4PaJTOPWc2IpZzp4k",
  authDomain: "seekandsought-38883.firebaseapp.com",
  projectId: "seekandsought-38883",
  storageBucket: "seekandsought-38883.firebasestorage.app",
  messagingSenderId: "82740994442",
  appId: "1:82740994442:web:a77b895fec0e45e98ba873"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
export { db, auth };