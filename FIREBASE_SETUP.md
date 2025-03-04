# Firebase Setup Guide

This guide will help you set up Firebase for the Tile Cutting Guide App.

## Prerequisites

1. A Google account
2. Node.js and npm installed on your machine

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter a project name (e.g., "Tile Cutting Guide")
4. Choose whether to enable Google Analytics (recommended)
5. Accept the terms and click "Create project"
6. Wait for the project to be created, then click "Continue"

## Step 2: Register Your App with Firebase

### For Web:

1. On the Firebase project overview page, click the web icon (</>) to add a web app
2. Enter a nickname for your app (e.g., "Tile Cutting Guide Web")
3. Check the box for "Also set up Firebase Hosting" if you plan to use it
4. Click "Register app"
5. Copy the Firebase configuration object

### For Android:

1. On the Firebase project overview page, click the Android icon to add an Android app
2. Enter your Android package name (found in your `android/app/build.gradle` file)
3. Enter a nickname for your app (e.g., "Tile Cutting Guide Android")
4. Download the `google-services.json` file
5. Place the file in the `android/app` directory of your project

## Step 3: Configure Environment Variables

1. Copy the `.env.example` file to `.env`
2. Update the Firebase configuration values in the `.env` file with the values from your Firebase project:

```
FIREBASE_API_KEY=your-api-key
FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
FIREBASE_APP_ID=your-app-id
FIREBASE_MEASUREMENT_ID=your-measurement-id
```

## Step 4: Enable Authentication Methods

1. In the Firebase Console, go to "Authentication" > "Sign-in method"
2. Enable the authentication methods you want to use:
   - Email/Password
   - Anonymous
   - Google (optional)
   - Apple (optional)
   - Facebook (optional)

## Step 5: Set Up Firestore Database

1. In the Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in production mode" or "Start in test mode" (for development)
4. Select a location for your database
5. Click "Enable"

## Step 6: Configure Security Rules

1. In the Firebase Console, go to "Firestore Database" > "Rules"
2. Update the security rules to match your application's requirements:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read and write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Allow authenticated users to read and write their own projects
    match /projects/{projectId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

## Step 7: Test Your Firebase Integration

1. Run your application
2. Test the authentication flow:
   - Register a new user
   - Log in with the registered user
   - Log out
   - Try anonymous login
3. Test the project creation and management features

## Troubleshooting

- If you encounter issues with Firebase initialization, check that your environment variables are correctly set
- If authentication fails, verify that you've enabled the authentication methods in the Firebase Console
- If Firestore operations fail, check your security rules and ensure they allow the operations you're trying to perform

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Native Firebase](https://rnfirebase.io/)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Cloud Firestore](https://firebase.google.com/docs/firestore) 