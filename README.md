# Carrelage AI Assistant

A mobile application to help with tile layout planning and cutting optimization for DIY enthusiasts and professional tilers.

## Features

- **Room Measurement**: Easily measure rectangular or irregular rooms with camera integration
- **Tile Configuration**: Configure tile size, pattern, grout width, and other parameters
- **Layout Preview**: Visualize how tiles will be laid out in your space
- **Layout Optimization**: Automatically optimize tile placement to minimize cuts and wastage
- **Cutting Guide**: Detailed instructions for cutting tiles with visual guides
- **Material Estimation**: Calculate quantities and costs of tiles, grout, adhesive, and spacers with pattern-specific accuracy
- **Export Functionality**: Export layouts, cutting guides, and material lists
- **Project Management**: Save and manage multiple tiling projects

## Project Structure

The project follows a modular architecture with the following structure:

```
├── App.tsx                   # Main application component
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── camera/           # Camera-related components for measurements
│   │   └── measurement/      # Room measurement components
│   ├── screens/              # App screens
│   │   ├── configuration/    # Tile configuration screens
│   │   ├── export/           # Export and sharing screens
│   │   ├── measurement/      # Room measurement screens
│   │   │   ├── RoomTypeScreen.tsx        # Room type selection screen
│   │   │   ├── RectangularRoomScreen.tsx # Rectangular room measurement
│   │   │   ├── IrregularRoomScreen.tsx   # Irregular room measurement
│   │   │   └── MeasurementScreen.tsx     # Main measurement screen
│   │   ├── preview/          # Layout preview and cutting guide screens
│   │   ├── HomeScreen.tsx    # Application home screen
│   │   ├── ProjectDetailScreen.tsx # Project details screen
│   │   ├── ProjectsListScreen.tsx  # Projects list screen
│   │   └── HelpScreen.tsx    # Help and tutorial screen
│   ├── Navigation.tsx        # Navigation configuration
│   ├── types/                # TypeScript type definitions
│   │   ├── global.d.ts       # Global type definitions
│   │   ├── declarations.d.ts # Module declarations
│   │   └── svg.d.ts          # SVG-related type definitions
│   └── utils/                # Utility functions and helpers
│       ├── calculations/     # Layout optimization and material calculation
│       ├── export/           # Export utilities 
│       ├── storage/          # Project storage and persistence
│       └── theme.ts          # Application theme configuration
├── public/                   # Static assets for web version
├── .env                      # Environment configuration
├── package.json              # Project dependencies
└── tsconfig.json             # TypeScript configuration
```

## Pattern-Specific Material Calculations

The app features advanced material calculations that adjust based on the selected tile pattern:

### Grout Calculation
- **Grid Pattern**: Standard grout calculation based on tile dimensions
- **Brick Pattern**: Accounts for offset rows which create more vertical grout lines
- **Herringbone Pattern**: Calculates increased grout usage due to complex joint patterns
- **Diagonal Pattern**: Adjusts for the increased grout line length (approximately √2 factor)

### Adhesive Calculation
- Base coverage adjusted by pattern complexity:
  - Grid: 1.0x (standard)
  - Brick: 1.05x
  - Diagonal: 1.1x
  - Herringbone: 1.15x
- Further adjusted based on tile size and thickness

### Spacers Calculation
- Spacers per tile varies by pattern:
  - Grid: 1.0 spacer per tile
  - Brick: 1.2 spacers per tile
  - Herringbone: 1.5 spacers per tile
  - Diagonal: 1.1 spacers per tile

## Development Roadmap

### Phase 1: Core Functionality (Completed)
- Basic room measurement (rectangular rooms)
- Simple tile configuration
- Basic layout preview
- Project saving and loading

### Phase 2: Enhanced Measurement (Completed)
- Camera integration for measurements
- Irregular room support
- Reference object measurement
- Enhanced tile configuration options

### Phase 3: Advanced Layout Engine (Completed)
- Layout optimization algorithms
- Multiple pattern support (grid, brick, diagonal, herringbone)
- Cutting guide generation
- Material quantity calculation and cost estimation
- Enhanced user experience

### Phase 4: Export and Sharing (In Progress)
- ✅ PDF export of layouts and cutting plans
- ✅ Project sharing
- Cloud backup
- Collaboration features

### Phase 5: Advanced Features (Planned)
- Multiple room support
- 3D visualization
- AR preview
- Professional tools for contractors

## Recent Optimizations

The codebase has been optimized with the following improvements:

1. **Navigation Structure**: Improved navigation with proper type definitions and screen organization
2. **Component Architecture**: Enhanced component structure with clear separation of concerns
3. **Testing Framework**: 
   - Comprehensive unit tests for utility functions
   - Test coverage for calculation utilities (MeasurementUtils, MaterialCalculator, LayoutOptimizer)
   - Proper mocking of navigation and hooks
4. **Type Safety**: Improved TypeScript type definitions throughout the codebase
5. **Code Reusability**: Enhanced reusable components and utility functions
6. **Error Handling**: Added more robust validation and error handling to calculation functions
7. **Performance Optimization**: Improved computation in layout algorithms for better responsiveness

## Testing

The project uses Jest for testing. All utility functions have comprehensive unit tests to ensure accurate calculations.

To run the tests:

```bash
npm test
```

To run tests with coverage report:

```bash
npm test -- --coverage
```

The testing framework focuses on:

1. **Utility Functions**: Testing core calculation utilities
2. **Component Rendering**: Ensuring components render correctly
3. **Navigation Flow**: Validating navigation between screens
4. **Business Logic**: Verifying that business logic functions correctly

## Implementation Summary

The app has been implemented with a focus on accuracy and usability:

1. **Layout Optimization Engine**: The `LayoutOptimizer.ts` utility provides sophisticated algorithms for different tile patterns:
   - Grid pattern (standard)
   - Brick pattern (offset rows)
   - Diagonal pattern (45-degree rotation)
   - Herringbone pattern (complex interlocking)

2. **Material Calculation System**: The `MaterialCalculator.ts` utility provides precise estimates for:
   - Tile quantities (whole tiles, cut tiles, wastage)
   - Grout requirements (adjusted for pattern complexity)
   - Adhesive needs (based on pattern, tile size, and thickness)
   - Spacer counts (varies by pattern type)

3. **User Interface**: Intuitive screens for:
   - Room measurement with camera integration
   - Tile configuration with pattern selection
   - Layout preview with zoom and pan
   - Cutting guide with detailed instructions
   - Material estimation with cost breakdown

4. **Data Management**: Robust storage system for:
   - Project saving and loading
   - Configuration persistence
   - Export capabilities

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- React Native development environment
- Android Studio or Xcode for mobile development

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/carrelage-ai-assistant.git
   cd carrelage-ai-assistant
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Run the app:
   ```
   # For Web
   npm run web
   
   # For iOS
   npm run ios
   
   # For Android
   npm run android
   ```

### Development and Debugging

The application supports two running modes:

1. **Normal Mode**: Standard application view for regular development and testing
   ```
   npm run web
   ```

2. **Debug Mode**: Enhanced diagnostic view with additional debugging tools and component visualization
   ```
   npm run debug-web
   ```

When switching between modes, the application will use different entry points:
- Normal mode uses `index.web.js` which points to the main `App.tsx`
- Debug mode uses `index.debug.js` which points to `SimpleDiagnosticApp.tsx`

This allows developers to easily switch between clean UI for regular testing and a diagnostic interface for troubleshooting.

## Environment Configuration

The application uses environment variables for configuration. Copy the `.env.example` file to `.env` and adjust the values as needed:

```
API_BASE_URL=https://api.carrelage-assistant.com
ENABLE_ANALYTICS=true
LOGGING_LEVEL=error
ENVIRONMENT=development
VERSION=1.0.0
BUILD_NUMBER=10
```

## Technologies Used

- **React Native**: Cross-platform mobile framework
- **TypeScript**: Type-safe JavaScript
- **React Navigation**: Navigation library
- **React Native Paper**: Material Design components
- **React Native SVG**: SVG rendering for layouts
- **Async Storage**: Local data persistence
- **React Native Camera**: Camera integration

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Environment Variables Setup

This application uses environment variables for configuration. Follow these steps to set up your environment:

### 1. Create a `.env` file

Create a `.env` file in the root of your project with the following variables:

```
# Firebase Configuration
FIREBASE_API_KEY=YOUR_API_KEY
FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
FIREBASE_APP_ID=YOUR_APP_ID
FIREBASE_MEASUREMENT_ID=YOUR_MEASUREMENT_ID

# App Configuration
ENVIRONMENT=development
VERSION=1.0.0
BUILD_NUMBER=10
```

Replace the placeholder values with your actual Firebase configuration.

### 2. Web Environment Variables

For the web version of the app, we use `dotenv-webpack` to load environment variables. The webpack configuration has been updated to use this plugin.

### 3. Native Environment Variables

For the native (iOS/Android) versions of the app, environment variables are handled differently:

- **iOS**: Environment variables are set in the Info.plist file
- **Android**: Environment variables are set in the build.gradle file

## Development

### Running the App

- **Web**: `npm run web`
- **iOS**: `npm run ios`
- **Android**: `npm run android`

### Firebase Configuration

The app uses Firebase for authentication, database, and storage. The Firebase configuration is loaded from environment variables in both web and native environments.

In development mode, you can use the MockAuthProvider for testing without a Firebase connection.

## Troubleshooting

### Environment Variables Not Loading

If environment variables are not loading correctly:

1. Make sure your `.env` file is in the root directory
2. Check that the webpack configuration includes the dotenv-webpack plugin
3. Restart the development server

### Firebase Connection Issues

If you're having issues connecting to Firebase:

1. Verify your Firebase configuration values
2. Check that you have the correct Firebase SDK versions installed
3. Make sure your Firebase project has the necessary services enabled

## Firebase Authentication Setup

If you encounter the error `auth/configuration-not-found` when trying to sign in anonymously or create a user, follow these steps:

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `tile-cutting-ai-assistant`
3. In the left sidebar, click on **Authentication**
4. Click on the **Sign-in method** tab
5. Enable the authentication methods you want to use:
   - For anonymous login: Enable the **Anonymous** sign-in method
   - For email/password: Enable the **Email/Password** sign-in method
6. Click **Save**

## Environment Configuration

Make sure your `.env` file has the correct Firebase configuration:

```
# Firebase Configuration
FIREBASE_API_KEY=AIzaSyBcKMdM7IKNstwgwjCKVPG6OW-ZsEVg5xs
FIREBASE_AUTH_DOMAIN=tile-cutting-ai-assistant.firebaseapp.com
FIREBASE_PROJECT_ID=tile-cutting-ai-assistant
FIREBASE_STORAGE_BUCKET=tile-cutting-ai-assistant.appspot.com
FIREBASE_MESSAGING_SENDER_ID=232493741818
FIREBASE_APP_ID=1:232493741818:web:f348387a1f6c73972e7b43
FIREBASE_MEASUREMENT_ID=G-PTKR8WR7X2
```

## Troubleshooting

If you still encounter issues:

1. Check the Firebase console for any error messages or warnings
2. Make sure you have the correct Firebase project selected
3. Verify that your app's package name/bundle ID matches what's registered in Firebase
4. Try clearing the app's data and cache, then restart the app
5. Check the Firebase Authentication documentation for more information: [Firebase Authentication](https://firebase.google.com/docs/auth)
