import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { Platform } from 'react-native';

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || 'tile-cutting-ai-assistant.firebaseapp.com',
  projectId: process.env.FIREBASE_PROJECT_ID || 'tile-cutting-ai-assistant',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'tile-cutting-ai-assistant.appspot.com',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '232493741818',
  appId: process.env.FIREBASE_APP_ID || '1:232493741818:web:f348387a1f6c73972e7b43',
  measurementId: process.env.FIREBASE_MEASUREMENT_ID || 'G-PTKR8WR7X2',
};

// Log complete configuration for debugging (without sensitive values)
console.log('Firebase native configuration details:', {
  apiKey: firebaseConfig.apiKey ? 'Configured' : 'Missing',
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId ? 'Configured' : 'Missing',
  measurementId: firebaseConfig.measurementId ? 'Configured' : 'Missing',
  platform: Platform.OS,
});

// Initialize Firebase
let app, auth, db, storage;

try {
  console.log('Initializing Firebase app with configuration (native)...');
  
  // Validate configuration before initializing
  if (!firebaseConfig.apiKey) {
    throw new Error('Firebase API key is missing. Please set FIREBASE_API_KEY environment variable.');
  }

  if (!firebaseConfig.projectId) {
    throw new Error('Firebase Project ID is missing. Please set FIREBASE_PROJECT_ID environment variable.');
  }

  if (!firebaseConfig.appId) {
    throw new Error('Firebase App ID is missing. Please set FIREBASE_APP_ID environment variable.');
  }
  
  // Initialize Firebase app
  app = initializeApp(firebaseConfig);
  console.log('Firebase app initialized successfully with ID (native):', app.name);
  
  // Initialize Firebase auth
  console.log('Initializing Firebase auth (native)...');
  auth = getAuth(app);
  console.log('Firebase auth initialized successfully (native)');
  
  // Initialize Firebase Firestore
  console.log('Initializing Firebase Firestore (native)...');
  db = getFirestore(app);
  console.log('Firebase Firestore initialized successfully (native)');
  
  // Initialize Firebase Storage
  console.log('Initializing Firebase Storage (native)...');
  storage = getStorage(app);
  console.log('Firebase Storage initialized successfully (native)');

  // Log initialization success
  console.log('Firebase native services initialized successfully for project:', firebaseConfig.projectId);
} catch (error) {
  console.error('Error initializing Firebase (native):', error);
  // Don't throw the error, just log it to prevent app crashes
  console.error('Firebase initialization failed, but continuing app execution');
}

export { app, auth, db, storage }; 