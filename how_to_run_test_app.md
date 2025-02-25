# Running Carrelage AI Assistant Test App

This guide provides step-by-step instructions for running the Tile Cutting Guide app on both web and Android platforms for testing purposes.

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or later)
- [npm](https://www.npmjs.com/) (v6 or later)
- [Git](https://git-scm.com/)
- For Android:
  - [Android Studio](https://developer.android.com/studio)
  - Android SDK
  - Java Development Kit (JDK)
  - A physical Android device or emulator
- For Web:
  - A modern web browser (Chrome, Firefox, Safari)

## Setup Environment

1. Clone the repository (if you haven't already):
   ```bash
   git clone https://github.com/yourusername/carrelage-ai-assistant.git
   cd carrelage-ai-assistant
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running on Web

The web version is the easiest way to test the application during development.

1. Start the web development server:
   ```bash
   npm run web
   # OR use the script
   ./run-web.sh
   ```

2. The app should automatically open in your default browser at `http://localhost:8080`.

3. If the app doesn't open automatically, manually navigate to `http://localhost:8080` in your web browser.

## Running on Android

### Option 1: Using Android Studio

1. Open Android Studio.

2. Select "Open an Existing Project" and navigate to the project directory.

3. Wait for the project to sync and build.

4. Connect your Android device via USB or set up an emulator.

5. Enable USB Debugging on your device (if using a physical device):
   - Go to Settings > About Phone > Tap Build Number 7 times to enable Developer Options
   - Go back to Settings > System > Developer Options > Enable USB Debugging

6. Run the app by clicking the "Run" button in Android Studio.

### Option 2: Using Command Line

1. Ensure your Android device is connected and recognized (or an emulator is running):
   ```bash
   adb devices
   ```
   This should list your connected devices/emulators.

2. Start the Metro bundler:
   ```bash
   npm start
   ```

3. In a separate terminal, run the app on your Android device:
   ```bash
   npm run android
   # OR use the script
   ./run-android.sh
   ```

## Troubleshooting

### Common Web Issues

1. **Port already in use**
   ```
   Error: Port 8080 is already in use
   ```
   Solution: Either close the application using port 8080 or change the port in `webpack.config.js`.

2. **Blank screen or loading issues**
   - Check browser console for errors
   - Try clearing browser cache
   - Ensure all dependencies are installed correctly

### Common Android Issues

1. **SDK Location not found**
   - Create a `local.properties` file in the android folder with:
     ```
     sdk.dir=/path/to/your/Android/sdk
     ```

2. **Gradle build failed**
   - Ensure you have the correct JDK version installed
   - Run `./gradlew clean` in the android directory
   - Check that all dependencies are installed correctly

3. **App crashes on startup**
   - Check logcat for error messages
   - Ensure your Android device/emulator meets the minimum requirements
   - Clear app data and cache

4. **Metro bundler connection issues**
   - Ensure your device and computer are on the same network
   - Try running `adb reverse tcp:8081 tcp:8081`
   - Restart the Metro bundler and the application

## Debugging

### Web Debugging

- Use browser developer tools (F12 or Right-click > Inspect)
- React Developer Tools browser extension is recommended

### Android Debugging

- Use Chrome Remote Debugging:
  1. Open Chrome and navigate to `chrome://inspect`
  2. Ensure USB Debugging is enabled on your device
  3. Your app should appear in the list of remote targets
  4. Click "inspect" to open the dev tools

## Testing Features

Once the app is running, you can test the following key features:

1. **Room Measurement**:
   - Select room type (rectangular or irregular)
   - Enter dimensions or define points
   - Test unit conversion between feet and meters

2. **Navigation**:
   - Verify that navigation between screens works correctly
   - Test back button functionality

3. **UI Components**:
   - Verify that all buttons and inputs are responsive
   - Test form validation

## Building for Production

### Web Production Build

To create a production build for web:

```bash
npm run build-web
```

The build artifacts will be stored in the `dist/` directory.

### Android Production Build

To create a production APK:

```bash
cd android
./gradlew assembleRelease
```

The APK will be located at `android/app/build/outputs/apk/release/app-release.apk`.

## Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [React Native for Web Documentation](https://necolas.github.io/react-native-web/docs/)
- [Android Developers Documentation](https://developer.android.com/docs) 