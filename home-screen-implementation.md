# HomeScreen Implementation

## Overview

The HomeScreen is the main entry point for users after authentication. It provides access to all the main features of the Tile Cutting Guide app, including:

1. Creating new projects
2. Viewing existing projects
3. Accessing help information

## Navigation Flow

The app uses React Navigation to handle the navigation flow:

1. When the app starts, it checks if a user is authenticated:
   - If no user is authenticated, the LoginScreen is displayed
   - If a user is authenticated, the HomeScreen is displayed

2. From the HomeScreen, users can navigate to:
   - New Project creation (opens a modal on the HomeScreen)
   - Projects List (to view and manage existing projects)
   - Help Screen (for tutorials and assistance)

## Implementation Details

The HomeScreen is implemented in `src/screens/HomeScreen.tsx` and includes:

- A header with the app title and user information
- A logout button
- Cards for the main features (New Project, Your Projects, Need Help?)
- A modal for creating new projects

The navigation is set up in `App.tsx` using conditional rendering based on the authentication state:

```typescript
<Stack.Navigator screenOptions={{ headerShown: false }}>
  {user ? (
    // User is signed in - show app screens
    <>
      <Stack.Screen name="Home" component={HomeScreen} />
      {/* Other app screens */}
    </>
  ) : (
    // User is not signed in - show auth screens
    <>
      <Stack.Screen name="Login" component={LoginScreen} />
      {/* Other auth screens */}
    </>
  )}
</Stack.Navigator>
```

## Authentication Integration

The HomeScreen uses the `useAuth` hook from the AuthContext to:

1. Access the current user information
2. Display personalized content based on the user type (anonymous or registered)
3. Handle logout functionality

## Project Management

The HomeScreen integrates with the ProjectService to:

1. Create new projects
2. Navigate to the Measurement screen after project creation
3. Access the list of existing projects

## Debug Features

In development mode, the HomeScreen includes:

1. A debug button to toggle the debug panel
2. Enhanced logging for authentication and navigation events
3. Error handling with detailed error messages

## Testing

To test the HomeScreen:

1. Log in with a registered user or continue as a guest
2. Verify that the HomeScreen is displayed with the correct user information
3. Test creating a new project
4. Test navigating to the Projects List
5. Test navigating to the Help screen
6. Test the logout functionality 