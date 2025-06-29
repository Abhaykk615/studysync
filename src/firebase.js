// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAFFCMGr12dOyWA2njHLAZWex-LSZju8go", // replace with your real key
  authDomain: "studysync-client.firebaseapp.com",
  projectId: "studysync-client",
  storageBucket: "studysync-client.appspot.com",
  messagingSenderId: "xxxxxxxx",
  appId: "1:xxxxxxxx:web:xxxxxxxx"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
