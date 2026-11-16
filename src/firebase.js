import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBEsRTYZ-zzEsxV8-SocBWMlT23nQHsBjU",
  authDomain: "peoplesdentalcare.firebaseapp.com",
  projectId: "peoplesdentalcare",
  storageBucket: "peoplesdentalcare.firebasestorage.app",
  messagingSenderId: "828092728207",
  appId: "1:828092728207:web:daef984fba795c1bc4c1fa",
  measurementId: "G-ZP1PX8W6GK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// THIS IS THE CRITICAL LINE: Notice the 'export' keyword before 'const db'
export const db = getFirestore(app);