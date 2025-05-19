# Onboarding Feature

## Overview
The onboarding feature provides new users with a guided introduction to the Tile Cutting Guide app. It helps users understand the app's core functionality and how to get started with their first tile project.

## Components

### OnboardingContext
- Manages the onboarding state using AsyncStorage
- Provides functions to check, complete, and show onboarding
- Integrates with navigation to handle onboarding flow

### OnboardingScreen
- Displays a series of tutorial screens introducing key features
- Includes interactive elements to demonstrate functionality
- Provides a clear path to start using the app

## Implementation Details

### State Management
- Uses AsyncStorage to persist onboarding completion status
- Key: `@tile_cutting_guide:onboarding_completed`
- Value: `'true'` when onboarding is completed

### Navigation
- Onboarding screen is accessible from:
  - First app launch (for new users)
  - Tutorial button in the app header
- Navigation type: `NativeStackNavigationProp<RootStackParamList>`

### User Flow
1. New user launches app
2. OnboardingContext checks completion status
3. If not completed, shows onboarding screen
4. User can complete onboarding or skip
5. Status is saved to AsyncStorage
6. User can access tutorial again via header button

## Usage

### Accessing Onboarding
```typescript
import { useOnboarding } from '../contexts/OnboardingContext';

const { showOnboarding } = useOnboarding();
showOnboarding();
```

### Checking Completion Status
```typescript
const { hasCompletedOnboarding } = useOnboarding();
```

### Completing Onboarding
```typescript
const { completeOnboarding } = useOnboarding();
await completeOnboarding();
```

## Future Improvements
- Add more interactive tutorials
- Include video demonstrations
- Add progress tracking
- Implement feature-specific tutorials
- Add user feedback collection 