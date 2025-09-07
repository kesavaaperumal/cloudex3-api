import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDuLUheZPewv1xYf_WC44X3a4_oZaPVPZ8",
  authDomain: "hostelmanagement-4d634.firebaseapp.com",
  projectId: "hostelmanagement-4d634",
  storageBucket: "hostelmanagement-4d634.appspot.com",
  messagingSenderId: "506941807853",
  appId: "1:506941807853:web:d61ea5f607443c2e0300e4"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
