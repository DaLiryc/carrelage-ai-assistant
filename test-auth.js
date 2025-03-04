// Simple script to test Firebase authentication

// Import Firebase
const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword, signInAnonymously } = require('firebase/auth');

// Firebase configuration from .env
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || 'AIzaSyBcKMdM7IKNstwgwjCKVPG6OW-ZsEVg5xs',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || 'tile-cutting-ai-assistant.firebaseapp.com',
  projectId: process.env.FIREBASE_PROJECT_ID || 'tile-cutting-ai-assistant',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'tile-cutting-ai-assistant.appspot.com',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '232493741818',
  appId: process.env.FIREBASE_APP_ID || '1:232493741818:web:f348387a1f6c73972e7b43',
  measurementId: process.env.FIREBASE_MEASUREMENT_ID || 'G-PTKR8WR7X2',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Test anonymous sign-in
async function testAnonymousSignIn() {
  try {
    console.log('Testing anonymous sign-in...');
    const userCredential = await signInAnonymously(auth);
    console.log('Anonymous sign-in successful!');
    console.log('User:', userCredential.user.uid);
    return userCredential.user;
  } catch (error) {
    console.error('Anonymous sign-in failed:', error.code, error.message);
    throw error;
  }
}

// Test email/password sign-in
async function testEmailSignIn(email, password) {
  try {
    console.log(`Testing email sign-in for ${email}...`);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log('Email sign-in successful!');
    console.log('User:', userCredential.user.uid);
    return userCredential.user;
  } catch (error) {
    console.error('Email sign-in failed:', error.code, error.message);
    throw error;
  }
}

// Run tests
async function runTests() {
  try {
    // Test anonymous sign-in
    const anonymousUser = await testAnonymousSignIn();
    console.log('Anonymous user:', anonymousUser.uid);
    
    // Sign out
    await auth.signOut();
    console.log('Signed out successfully');
    
    // Test email sign-in (replace with valid credentials)
    // const emailUser = await testEmailSignIn('test@example.com', 'password123');
    // console.log('Email user:', emailUser.uid);
    
    console.log('All tests completed successfully!');
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the tests
runTests();
