// Firebase configuration placeholder
// Please replace with your actual configuration from the Firebase console
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBo7AHL-fnoCv2lnOfVQ-XzrZefY6fNkuo",
  authDomain: "rico-haws-place-45a0c.firebaseapp.com",
  projectId: "rico-haws-place-45a0c",
  storageBucket: "rico-haws-place-45a0c.firebasestorage.app",
  messagingSenderId: "421004857563",
  appId: "1:421004857563:web:c37dee6ef3da086766bcfe"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
