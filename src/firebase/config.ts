import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import configJson from '../../firebase-applet-config.json';

// Fallback logic: check if the config is just a placeholder
const isPlaceholder = 
  !configJson.apiKey || 
  configJson.apiKey === 'dummy' || 
  configJson.apiKey.startsWith('remixed-') || 
  configJson.apiKey === 'REPLACE_ME';

const firebaseConfig = isPlaceholder ? {
  apiKey: "demo-api-key",
  authDomain: "demo.firebaseapp.com",
  projectId: "demo-project",
  storageBucket: "demo.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
} : configJson;

export const isDemoMode = isPlaceholder;

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
