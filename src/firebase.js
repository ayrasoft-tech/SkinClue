import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBMZ4QPF7Tvp9q0DNsKc-x1TEne08No0LY",
  authDomain: "webapp-671e6.firebaseapp.com",
  projectId: "webapp-671e6",
  storageBucket: "webapp-671e6.firebasestorage.app",
  messagingSenderId: "596364957000",
  appId: "1:596364957000:web:b19e4b707f14c217ac8f7d",
  measurementId: "G-KDPPDZWW5E"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// THIS IS THE CRITICAL LINE: Notice the 'export' keyword before 'const db'
export const db = getFirestore(app);