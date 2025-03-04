# Firebase Authentication Troubleshooting Guide

## Common Firebase Authentication Errors

### 1. `auth/configuration-not-found`

**Cause**: This error occurs when Firebase cannot find a valid configuration for the authentication service.

**Solutions**:
- Verify that the Firebase configuration object has all required fields
- Check that the `storageBucket` URL format is correct (should be `project-id.appspot.com`)
- Ensure the Firebase project exists and is properly set up in the Firebase Console
- Confirm that the API key is valid and has not been restricted

### 2. `auth/operation-not-allowed`

**Cause**: The authentication method being used is not enabled in the Firebase Console.

**Solutions**:
- Go to the Firebase Console > Authentication > Sign-in method
- Enable the authentication method you're trying to use (Email/Password, Anonymous, etc.)
- Save the changes and try again

### 3. `auth/invalid-email`

**Cause**: The email address format is invalid.

**Solutions**:
- Validate email format on the client side before sending to Firebase
- Check for typos or formatting issues in the email address

### 4. `auth/user-disabled`

**Cause**: The user account has been disabled by an administrator.

**Solutions**:
- Check the Firebase Console to see if the user is disabled
- Re-enable the user account if appropriate

### 5. `auth/user-not-found` or `auth/wrong-password`

**Cause**: No user record corresponds to the provided identifier, or the password is invalid.

**Solutions**:
- For security reasons, don't specify which one failed
- Provide a generic "Invalid email or password" message
- Implement a "Forgot Password" feature

## Debugging Steps

1. **Enable Verbose Logging**:
   ```javascript
   import { getAuth, connectAuthEmulator } from "firebase/auth";
   const auth = getAuth();
   // Enable debug mode in development
   if (process.env.NODE_ENV === 'development') {
     connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: false });
   }
   ```

2. **Check Browser Console**:
   - Open browser developer tools (F12)
   - Look for errors in the Console tab
   - Filter for "firebase" or "auth" to find relevant messages

3. **Verify Firebase Configuration**:
   - Double-check all configuration values against the Firebase Console
   - Ensure you're using the correct project
   - Check that the API key has not been restricted

4. **Test with Firebase Emulator**:
   - Set up the Firebase Emulator Suite for local testing
   - This can help isolate if the issue is with your code or the Firebase service

5. **Check Network Requests**:
   - Use the Network tab in browser developer tools
   - Look for requests to `identitytoolkit.googleapis.com`
   - Check the response for detailed error information

## Specific Fixes for Common Issues

### Fix for `auth/configuration-not-found` Error

```javascript
// Correct format for Firebase configuration
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com", // Note the correct format
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};
```

### Fix for Inconsistent User State

```javascript
// Add persistence to keep the user logged in
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";

const auth = getAuth();
setPersistence(auth, browserLocalPersistence)
  .then(() => {
    // Existing and future Auth states are now persisted in local storage
    console.log("Persistence set to LOCAL");
  })
  .catch((error) => {
    console.error("Error setting persistence:", error);
  });
```

## Debugging Tools in This App

### Debug Panel

This app includes a built-in debug panel that can help diagnose authentication issues:

1. **Accessing the Debug Panel**:
   - In development mode, click the "Show Debug" button in the top-right corner
   - Or press Ctrl+` to toggle the debug console in the browser

2. **Using the Debug Panel**:
   - View authentication events and errors
   - Run diagnostics to check Firebase configuration
   - Clear debug information to start fresh

### Debug Logging

The app includes enhanced logging for authentication events:

1. **Console Logs**:
   - All authentication events are logged to the console
   - Errors include detailed information about what went wrong

2. **Debug Storage**:
   - Authentication events are stored for later analysis
   - This helps track the sequence of events that led to an error

## When to Contact Firebase Support

If you've tried all the troubleshooting steps and still encounter issues, consider:

1. Checking the [Firebase Status Dashboard](https://status.firebase.google.com/)
2. Reviewing the [Firebase documentation](https://firebase.google.com/docs/auth)
3. Searching for similar issues on [Stack Overflow](https://stackoverflow.com/questions/tagged/firebase-authentication)
4. Filing a bug report through the [Firebase support channels](https://firebase.google.com/support) 