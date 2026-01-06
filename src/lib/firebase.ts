import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
const firebaseConfig = {
  apiKey: "AIzaSyBUcteXn5ihTPNAe_QLtx7SS3PSpXOTe-0",
  authDomain: "ecocampus-6e107.firebaseapp.com",
  projectId: "ecocampus-6e107",
  storageBucket: "ecocampus-6e107.firebasestorage.app",
  messagingSenderId: "186582023184",
  appId: "1:186582023184:web:74fae3317627c70d429e95",
  measurementId: "G-M2HBDZ8V10",
  databaseURL: "https://ecocampus-6e107-default-rtdb.firebaseio.com"
};


const app = initializeApp(firebaseConfig);

// Services (we'll use them later)
export const auth = getAuth(app);
export const db = getDatabase(app);
export const storage = getStorage(app);