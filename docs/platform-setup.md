// This file documents the setup and troubleshooting for the web platform of the Tile Cutting Guide App.

# Web Platform Setup and Troubleshooting

## Web Entry Point
- The app uses `index.web.js` as the entry point for web builds.
- The app is mounted to the `#root` element in `public/index.html`.

## Firebase Web Configuration
- Firebase is initialized in `src/services/firebase/webConfig.ts`.
- Uses environment variables with fallbacks for all required Firebase config values.
- Includes robust error handling and logging for initialization.

## Polyfills and Web Utilities
- Polyfills for AsyncStorage, file system, vector icons, and fonts are present in `src/utils/web/` for web compatibility.

## Icon Library Issue and Fix
- The initial web build failed due to missing `@expo/vector-icons` and `react-native-vector-icons`.
- Fix: Installed `react-native-vector-icons` as a peer dependency.
- After installation, the web build succeeded with no errors.

## Steps Taken
1. Verified presence of web entry point and root element.
2. Confirmed Firebase web config and usage.
3. Checked for and installed missing icon dependencies.
4. Rebuilt the web app and confirmed successful compilation.

## Next Steps
- Test all Firebase features (auth, Firestore, storage, analytics) in the running web app.
- Continue with further web-specific improvements or testing as needed.

## Project Management Enhancements
- Added a rename project feature: users can now rename projects from the project list via a pencil icon and modal dialog.
- Validation for empty and duplicate names is enforced.
- User feedback is provided for success and error cases.
- This is part of a broader enhancement plan for project CRUD operations and user experience. 