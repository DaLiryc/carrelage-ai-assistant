# Tile Cutting Guide App

A comprehensive mobile application for planning and executing tile installation projects. This app helps DIY enthusiasts and professional contractors calculate optimal tile layouts, create cutting guides, estimate material requirements, and export project details.

## Features

- **User Authentication**: Secure login and registration with Firebase
- **Project Management**: Create, view, and manage multiple tiling projects
- **Room Measurement**: Input room dimensions in various shapes
- **Tile Configuration**: Specify tile size, pattern, and grout width
- **Layout Preview**: Visualize the tile layout before installation
- **Cutting Guide**: Generate precise cutting instructions for each tile
- **Material Estimation**: Calculate required tiles, grout, adhesive, and other materials
- **Cost Calculation**: Estimate the total cost of materials
- **Export Functionality**: Export project details in various formats (PDF, CSV, Image)
- **Cross-Platform**: Works on iOS, Android, and web platforms
- **Interactive Onboarding**: Guided tutorial for new users to learn app features
- **Pattern Tutorials**: Step-by-step guides for different tile patterns

## Technology Stack

- React Native for cross-platform mobile development
- Expo for simplified development workflow
- Firebase for authentication and data storage
- React Navigation for screen navigation
- TypeScript for type safety
- Custom UI components for consistent design

## Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/tile-cutting-guide-app.git
   cd tile-cutting-guide-app
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set up Firebase:
   - Create a Firebase project at [firebase.google.com](https://firebase.google.com)
   - Enable Authentication (Email/Password and Anonymous)
   - Create a Firestore database
   - Add your Firebase configuration to the app

4. Start the development server:
   ```
   npm start
   ```

5. Run on your preferred platform:
   ```
   npm run android
   npm run ios
   npm run web
   ```

## Project Structure

```
src/
├── components/        # Reusable UI components
├── contexts/          # React contexts (Auth, Theme, etc.)
├── navigation/        # Navigation configuration
├── screens/           # Application screens
├── utils/             # Utility functions and helpers
│   ├── calculations/  # Tile layout and material calculations
│   ├── storage/       # Data storage utilities
│   └── validation/    # Input validation
└── App.tsx            # Main application component
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Thanks to all contributors who have helped shape this project
- Special thanks to the React Native and Expo communities for their excellent documentation and support
