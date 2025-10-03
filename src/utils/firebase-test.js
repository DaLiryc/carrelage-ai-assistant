// Firebase configuration test script

import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';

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

// Test Firebase initialization
export const testFirebaseInit = () => {
  try {
    console.log('Testing Firebase initialization with configuration:', {
      apiKey: firebaseConfig.apiKey ? 'Configured' : 'Missing',
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      appId: firebaseConfig.appId ? 'Configured' : 'Missing',
    });
    
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    console.log('Firebase app initialized successfully with name:', app.name);
    
    // Initialize Auth
    const auth = getAuth(app);
    console.log('Firebase auth initialized successfully');
    
    return { success: true, app, auth };
  } catch (error) {
    console.error('Firebase initialization test failed:', error);
    return { success: false, error };
  }
};

// Test anonymous sign-in
export const testAnonymousSignIn = async () => {
  try {
    const { success, app, auth, error } = testFirebaseInit();
    
    if (!success) {
      console.error('Cannot test sign-in because initialization failed:', error);
      return { success: false, error };
    }
    
    console.log('Testing anonymous sign-in...');
    const userCredential = await signInAnonymously(auth);
    console.log('Anonymous sign-in successful! User:', userCredential.user.uid);
    
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error('Anonymous sign-in test failed:', error.code, error.message);
    return { success: false, error };
  }
};

// Run tests if this file is executed directly
if (typeof require !== 'undefined' && require.main === module) {
  testAnonymousSignIn()
    .then(result => {
      if (result.success) {
        console.log('All tests passed!');
      } else {
        console.error('Tests failed!');
      }
    })
    .catch(error => {
      console.error('Error running tests:', error);
    });
} 