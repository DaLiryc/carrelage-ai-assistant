# Carrelage AI Assistant - Setup and Deployment Instructions

This document provides detailed instructions for setting up, developing, and deploying the Carrelage AI Assistant application on various platforms.

## Table of Contents

1. [Development Environment Setup](#development-environment-setup)
2. [Project Configuration](#project-configuration)
3. [Running the Application](#running-the-application)
4. [Deployment Instructions](#deployment-instructions)
   - [Android Deployment](#android-deployment)
   - [iOS Deployment](#ios-deployment)
   - [Web Deployment](#web-deployment)
5. [Troubleshooting](#troubleshooting)
6. [Patching Dependencies](#patching-dependencies)

## Development Environment Setup

### Prerequisites

- **Node.js**: Version 14.x or later
  ```bash
  # Check your Node.js version
  node -v
  ```

- **npm**: Version 6.x or later
  ```bash
  # Check your npm version
  npm -v
  ```

- **React Native CLI**: For running and building the app
  ```bash
  # Install React Native CLI globally
  npm install -g react-native-cli
  ```

- **Platform-specific tools**:
  - **Android**: Android Studio, Android SDK, JDK 11
  - **iOS**: Xcode (Mac only), CocoaPods
  - **Web**: Modern web browser

### Initial Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/carrelage-ai-assistant.git
   cd carrelage-ai-assistant
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment with direnv (optional but recommended):
   ```bash
   # Install direnv if not already installed
   # On Ubuntu/Debian
   sudo apt-get install direnv
   
   # On macOS with Homebrew
   brew install direnv
   
   # Add to your shell configuration (.bashrc, .zshrc, etc.)
   echo 'eval "$(direnv hook bash)"' >> ~/.bashrc  # or ~/.zshrc for zsh
   
   # Reload your shell configuration
   source ~/.bashrc  # or ~/.zshrc for zsh
   
   # Allow direnv in the project directory
   direnv allow
   ```

## Project Configuration

### Metro Configuration

The project uses Metro bundler for React Native. The configuration is in `metro.config.js`. If you encounter issues with the Metro bundler, ensure the configuration is correct:

```javascript
const { getDefaultConfig } = require('metro-config');

module.exports = (async () => {
  const defaultConfig = await getDefaultConfig(__dirname);
  const { assetExts, sourceExts } = defaultConfig.resolver;
  
  return {
    transformer: {
      getTransformOptions: async () => ({
        transform: {
          experimentalImportSupport: false,
          inlineRequires: true,
        },
      }),
      babelTransformerPath: require.resolve('react-native-svg-transformer'),
    },
    resolver: {
      assetExts: assetExts.filter(ext => ext !== 'svg'),
      sourceExts: [...sourceExts, 'svg'],
    },
  };
})();
```

### TypeScript Configuration

The project uses TypeScript for type safety. The configuration is in `tsconfig.json`. If you encounter TypeScript-related issues, check this file.

## Running the Application

### Development Mode

1. Start the Metro bundler:
   ```bash
   npm start
   ```

2. Run on Android:
   ```bash
   npm run android
   ```

3. Run on iOS (Mac only):
   ```bash
   npm run ios
   ```

4. For web (requires additional setup):
   ```bash
   npm run web
   ```

### Using Convenience Scripts

The project includes convenience scripts for running the app on different platforms:

1. Run on Android (starts Metro bundler automatically):
   ```bash
   ./run-android.sh
   ```

2. Run on iOS (starts Metro bundler automatically, Mac only):
   ```bash
   ./run-ios.sh
   ```

3. Run on Web:
   ```bash
   ./run-web.sh
   ```

These scripts automate the process of starting the Metro bundler and launching the app on the respective platform.

### Testing

Run tests using Jest:
```bash
npm test
```

## Deployment Instructions

### Using the Build Script

The project includes a versatile build script that can be used to build the application for different platforms:

```bash
# Show help information
./build.sh --help

# Build debug version for Android
./build.sh --platform android

# Build release version for Android
./build.sh --platform android --release

# Build debug version for iOS (Mac only)
./build.sh --platform ios

# Build release version for iOS (Mac only)
./build.sh --platform ios --release

# Build web version
./build.sh --platform web
```

This script automates the build process and ensures consistent builds across platforms.

### Android Deployment

1. **Generate a signing key** (if you don't have one):
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```

2. **Configure Gradle variables**:
   Create or edit `android/gradle.properties` and add:
   ```
   MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
   MYAPP_RELEASE_KEY_ALIAS=my-key-alias
   MYAPP_RELEASE_STORE_PASSWORD=*****
   MYAPP_RELEASE_KEY_PASSWORD=*****
   ```

3. **Configure signing in Gradle**:
   Edit `android/app/build.gradle` to include the signing configuration.

4. **Build the release APK**:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

5. **Test the release build**:
   ```bash
   npx react-native run-android --variant=release
   ```

6. The APK will be located at `android/app/build/outputs/apk/release/app-release.apk`

7. **Publish to Google Play Store**:
   - Create a developer account if you don't have one
   - Create a new application in the Google Play Console
   - Upload the APK and follow the submission process

### iOS Deployment

1. **Configure app signing in Xcode** (Mac only):
   - Open `ios/CarrelageAIAssistant.xcworkspace` in Xcode
   - Select your project in the Project Navigator
   - Select your target and go to the "Signing & Capabilities" tab
   - Sign in with your Apple Developer account
   - Select your team and provisioning profile

2. **Build the release version**:
   ```bash
   cd ios
   xcodebuild -workspace CarrelageAIAssistant.xcworkspace -scheme CarrelageAIAssistant -configuration Release -sdk iphoneos -archivePath CarrelageAIAssistant.xcarchive archive
   ```

3. **Create an IPA file**:
   - In Xcode, go to Window > Organizer
   - Select the archive you just created
   - Click "Distribute App"
   - Follow the steps in the distribution wizard

4. **Publish to App Store**:
   - Upload the IPA using Application Loader or Xcode
   - Go to App Store Connect to complete the submission process

### Web Deployment

To deploy the app as a web application, additional setup is required:

1. **Install react-native-web and related dependencies**:
   ```bash
   npm install --save-dev --legacy-peer-deps react-native-web react-dom@18.2.0 @babel/preset-env @babel/preset-react babel-plugin-react-native-web webpack webpack-cli webpack-dev-server babel-loader file-loader
   ```

2. **Configure webpack** (create a `webpack.config.js` file):
   ```javascript
   const path = require('path');
   const webpack = require('webpack');

   module.exports = {
     entry: './index.web.js',
     output: {
       path: path.resolve(__dirname, 'dist'),
       filename: 'bundle.web.js',
     },
     module: {
       rules: [
         {
           test: /\.(js|jsx|ts|tsx)$/,
           exclude: /node_modules/,
           use: {
             loader: 'babel-loader',
             options: {
               presets: ['@babel/preset-env', '@babel/preset-react'],
               plugins: ['react-native-web'],
             },
           },
         },
         {
           test: /\.(png|jpe?g|gif|svg)$/i,
           use: [
             {
               loader: 'file-loader',
             },
           ],
         },
       ],
     },
     resolve: {
       extensions: ['.web.js', '.js', '.web.tsx', '.tsx', '.web.ts', '.ts'],
       alias: {
         'react-native$': 'react-native-web',
       },
     },
     plugins: [
       new webpack.DefinePlugin({
         __DEV__: process.env.NODE_ENV !== 'production',
       }),
     ],
     devServer: {
       static: {
         directory: path.join(__dirname, 'public'),
       },
       compress: true,
       port: 9000,
     },
   };
   ```

3. **Create an entry point for web** (`index.web.js`):
   ```javascript
   import { AppRegistry } from 'react-native';
   import App from './App';

   AppRegistry.registerComponent('CarrelageAIAssistant', () => App);
   AppRegistry.runApplication('CarrelageAIAssistant', {
     rootTag: document.getElementById('root'),
   });
   ```

4. **Create an HTML file** (`public/index.html`):
   ```html
   <!DOCTYPE html>
   <html lang="en">
   <head>
     <meta charset="UTF-8">
     <meta name="viewport" content="width=device-width, initial-scale=1.0">
     <title>Carrelage AI Assistant</title>
     <style>
       html, body, #root {
         height: 100%;
         margin: 0;
         padding: 0;
       }
     </style>
   </head>
   <body>
     <div id="root"></div>
     <script src="/bundle.web.js"></script>
   </body>
   </html>
   ```

5. **Add web scripts to package.json**:
   ```json
   "scripts": {
     "web": "webpack serve --mode development",
     "build-web": "webpack --mode production"
   }
   ```

6. **Build for production**:
   ```bash
   npm run build-web
   ```

7. **Deploy to a web hosting service**:
   - Copy the contents of the `dist` directory to your web server
   - For services like Netlify, Vercel, or GitHub Pages, follow their specific deployment instructions

## Troubleshooting

### Common Issues

1. **Metro Bundler Issues**:
   - Error: `Cannot find module '@react-native/metro-config'`
   - Solution: Ensure you're using the correct import in metro.config.js:
     ```javascript
     const { getDefaultConfig } = require('metro-config');
     ```

2. **React Native SVG Issues**:
   - Error: SVG components not rendering correctly
   - Solution: Ensure react-native-svg and react-native-svg-transformer are properly installed and configured

3. **TypeScript Errors**:
   - Error: `Cannot find module '@tsconfig/react-native/tsconfig.json'`
   - Solution: Install the missing package:
     ```bash
     npm install --save-dev @tsconfig/react-native
     ```

4. **Android Build Failures**:
   - Check that your Android SDK and JDK versions are compatible with the project
   - Ensure all native dependencies are properly linked

5. **iOS Build Failures**:
   - Run `pod install` in the ios directory
   - Check that CocoaPods is properly installed and up to date

### Getting Help

If you encounter issues not covered in this document:

1. Check the React Native documentation: https://reactnative.dev/docs/getting-started
2. Search for similar issues on GitHub or Stack Overflow
3. Reach out to the project maintainers

## Patching Dependencies

The project uses patch-package to apply patches to dependencies. This is useful for fixing issues in dependencies without waiting for the maintainers to release a new version.

### Creating a Patch

1. Make changes to the files in `node_modules/<package-name>/`
2. Create a patch:
   ```bash
   npx patch-package <package-name>
   ```
3. The patch will be saved in the `patches` directory

### Applying Patches

Patches are automatically applied after `npm install` due to the `postinstall` script in `package.json`.

If you need to manually apply patches:
```bash
npx patch-package
```

### Example Patches

The project includes patches for the following dependencies:

- None yet, but patches will be added as needed

---

This document will be updated as the project evolves. Last updated: February 25, 2025 