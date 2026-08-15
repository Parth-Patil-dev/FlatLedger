import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  initializeFirestore,
  persistentLocalCache,
  memoryLocalCache,
  getFirestore,
  Firestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDQlnt9JAgTBPb9WOYrugwODjLq0CthPEI',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'sinuous-moon-pc9s2.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'sinuous-moon-pc9s2',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'sinuous-moon-pc9s2.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '276301046386',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:276301046386:web:f669ed5655a9c5f89f18eb',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const databaseId = import.meta.env.VITE_FIREBASE_DATABASE_ID || 'ai-studio-flatledger-64bbb3d2-fe31-4915-9ae6-309ffd4bbb69';

let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(
    app,
    {
      localCache: persistentLocalCache({}),
    },
    databaseId
  );
} catch (e) {
  try {
    dbInstance = getFirestore(app, databaseId);
  } catch {
    dbInstance = initializeFirestore(
      app,
      {
        localCache: memoryLocalCache(),
      },
      databaseId
    );
  }
}

export const db = dbInstance;
export const DEFAULT_FLAT_ID = 'flat_ashoka_402';

// Validate connection on boot
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'flats', DEFAULT_FLAT_ID));
    return true;
  } catch (error) {
    // If offline or network error, Firestore still serves from local cache
    return false;
  }
}

