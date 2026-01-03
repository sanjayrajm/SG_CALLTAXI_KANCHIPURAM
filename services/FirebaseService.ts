
import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

/**
 * SG NEURAL CORE: Firebase Intelligence Node
 * Optimized for Neural Email Signatures.
 */
const firebaseConfig = {
  apiKey: "AIzaSyAIGyysbGLRCFjNNOYf-eAHz-cR7sXgIsg",
  authDomain: "sgcalltaxi-75927.firebaseapp.com",
  projectId: "sgcalltaxi-75927",
  storageBucket: "sgcalltaxi-75927.firebasestorage.app",
  messagingSenderId: "788710500842",
  appId: "1:788710500842:web:6e8d2e850616b23d9a4f4d"
};

// INITIALIZATION FLOW
let appInstance: FirebaseApp;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

const ensureApp = (): FirebaseApp => {
  if (!appInstance) {
    const apps = getApps();
    appInstance = apps.length > 0 ? apps[0] : initializeApp(firebaseConfig);
    console.log("SG Neural Core: Root Node Synchronized");
  }
  return appInstance;
};

/**
 * Returns the active Firebase Auth instance.
 */
export const getSgAuth = (): Auth => {
  if (!authInstance) {
    const app = ensureApp();
    authInstance = getAuth(app);
    console.log("SG Neural Core: Auth Layer Registered");
  }
  return authInstance;
};

/**
 * Returns the active Firebase Firestore instance.
 */
export const getSgDb = (): Firestore => {
  if (!dbInstance) {
    const app = ensureApp();
    dbInstance = getFirestore(app);
    console.log("SG Neural Core: Firestore Layer Registered");
  }
  return dbInstance;
};

/**
 * Returns the active Firebase App instance.
 */
export const getSgApp = (): FirebaseApp => ensureApp();
