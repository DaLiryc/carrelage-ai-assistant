# Firebase Implementation Plan for Tile Cutting Guide App

## Phase 1: Core Authentication & Cloud Storage

### Step 1: Project Setup (1-2 days)
1. **Create Firebase Project**
   - Go to Firebase Console and create a new project
   - Configure project settings for web, iOS, and Android platforms
   - Enable necessary Firebase services (Authentication, Firestore, Storage)

2. **Install Firebase Dependencies**
   ```bash
   npm install firebase @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/firestore expo-firebase-recaptcha
   ```

3. **Configure Firebase in the App**
   - Create `src/utils/firebase/config.ts` with Firebase initialization
   - Set up environment variables for API keys
   - Create `.env.example` template for environment variables

### Step 2: Authentication Implementation (2-3 days)
1. **Create Authentication Service**
   - Implement `src/utils/firebase/AuthService.ts` with:
     - User registration
     - Login/logout functionality
     - Password reset
     - Session persistence
     - Current user state

2. **Create Authentication Context**
   - Implement `src/contexts/AuthContext.tsx` to:
     - Provide user state throughout the app
     - Handle authentication state changes
     - Expose authentication methods

3. **Develop Authentication Screens**
   - Create `src/screens/auth/LoginScreen.tsx`
   - Create `src/screens/auth/RegisterScreen.tsx`
   - Create `src/screens/auth/ForgotPasswordScreen.tsx`
   - Add form validation and error handling

4. **Update Navigation**
   - Modify navigation to include authentication flow
   - Implement protected routes for authenticated users
   - Add authentication state checks

### Step 3: Cloud Data Integration (3-4 days)
1. **Create Firestore Service**
   - Implement `src/utils/firebase/FirestoreService.ts` with:
     - CRUD operations for projects
     - User profile management
     - Data validation

2. **Update Project Service**
   - Modify existing `src/utils/ProjectService.ts` to:
     - Sync with Firestore when user is authenticated
     - Fall back to local storage when offline
     - Handle conflict resolution

3. **Implement User Profiles**
   - Create user document in Firestore on registration
   - Store basic user information and preferences
   - Track project count for freemium limits

4. **Add Offline Support**
   - Implement data caching for offline access
   - Add synchronization logic for when connection is restored
   - Handle conflict resolution

### Step 4: Security & Testing (2-3 days)
1. **Configure Firestore Security Rules**
   - Implement rules to restrict access to user's own data
   - Add validation rules for data integrity
   - Set up basic project count limits

2. **Add Error Handling**
   - Implement comprehensive error handling for Firebase operations
   - Create user-friendly error messages
   - Add retry mechanisms for failed operations

3. **Test Authentication Flow**
   - Test registration, login, and logout
   - Verify password reset functionality
   - Test authentication persistence

4. **Test Data Synchronization**
   - Verify project creation and updates sync to Firestore
   - Test offline functionality
   - Verify data integrity across devices

## Phase 2: Advanced Features & Monetization

### Step 1: Subscription Management (3-4 days)
1. **Integrate Payment Provider**
   - Set up RevenueCat or similar service
   - Configure subscription tiers
   - Implement purchase flow

2. **Create Subscription Service**
   - Implement `src/utils/firebase/SubscriptionService.ts`
   - Add subscription status verification
   - Create subscription state management

3. **Update User Profiles**
   - Add subscription status to user profiles
   - Store subscription history
   - Track subscription expiration

4. **Implement Cloud Functions**
   - Create functions to validate subscriptions
   - Set up webhook handlers for subscription events
   - Implement automatic renewal handling

### Step 2: Freemium Model Implementation (2-3 days)
1. **Define Freemium Limits**
   - Update Firestore security rules to enforce limits
   - Implement client-side validation
   - Create upgrade prompts

2. **Create Premium Features**
   - Implement feature flags based on subscription status
   - Add premium-only features
   - Create upgrade incentives

3. **Update Project Management**
   - Add project count tracking
   - Implement limit enforcement
   - Create premium project indicators

4. **Implement Analytics**
   - Track feature usage
   - Monitor conversion rates
   - Analyze user behavior

### Step 3: Advanced Sharing & Collaboration (3-4 days)
1. **Project Sharing**
   - Implement sharing via links or email
   - Create shared project access controls
   - Add collaborative editing features

2. **Export Enhancements**
   - Add cloud storage for exports
   - Implement sharing of exports
   - Create premium export formats

3. **Team Features**
   - Add team/organization support
   - Implement role-based permissions
   - Create team billing options

4. **Notifications**
   - Implement Firebase Cloud Messaging
   - Add notification preferences
   - Create activity feeds

### Step 4: Performance & Scale Optimization (2-3 days)
1. **Optimize Data Queries**
   - Implement pagination for large datasets
   - Add caching strategies
   - Optimize Firestore indexes

2. **Enhance Offline Support**
   - Improve conflict resolution
   - Add background synchronization
   - Implement data compression

3. **Performance Monitoring**
   - Set up Firebase Performance Monitoring
   - Add custom traces for critical paths
   - Implement performance-based optimizations

4. **Scale Testing**
   - Test with large datasets
   - Simulate multiple users
   - Verify subscription limit enforcement

## Implementation Timeline

### Phase 1: 8-12 days
- Project Setup: 1-2 days
- Authentication: 2-3 days
- Cloud Data: 3-4 days
- Security & Testing: 2-3 days

### Phase 2: 10-14 days
- Subscription Management: 3-4 days
- Freemium Model: 2-3 days
- Sharing & Collaboration: 3-4 days
- Performance & Scale: 2-3 days

## Technical Considerations

1. **Data Migration**
   - Plan for migrating existing local data to cloud
   - Create data validation and cleanup utilities
   - Implement version control for data schemas

2. **Testing Across Platforms**
   - Ensure consistent behavior on web, iOS, and Android
   - Test authentication flows on all platforms
   - Verify offline functionality across devices

3. **Security Best Practices**
   - Never store API keys in client code
   - Implement proper authentication state management
   - Use Firebase App Check to prevent abuse

4. **Cost Management**
   - Monitor Firebase usage
   - Implement caching to reduce read operations
   - Optimize queries to minimize costs

## Firebase Database Structure

### Collections

1. **users**
   ```
   users/{userId}
   {
     email: string,
     displayName: string,
     createdAt: timestamp,
     lastLogin: timestamp,
     subscription: {
       tier: string, // "free" | "premium" | "professional"
       startDate: timestamp,
       endDate: timestamp,
       autoRenew: boolean
     },
     settings: {
       defaultUnit: string,
       theme: string,
       notifications: boolean
     }
   }
   ```

2. **projects**
   ```
   projects/{projectId}
   {
     name: string,
     createdAt: timestamp,
     updatedAt: timestamp,
     ownerId: string,
     roomType: string,
     dimensions: {
       width: number,
       length: number
     } | {
       points: array,
       area: number,
       perimeter: number
     },
     unit: string,
     images: array,
     tileConfig: {
       width: number,
       length: number,
       thickness: number,
       pattern: string,
       groutWidth: number,
       wallSpacing: number
     },
     layoutResults: {
       totalTiles: number,
       wholeTiles: number,
       cutTiles: number,
       wastagePercentage: number
     },
     sharedWith: array // For Phase 2
   }
   ```

3. **exports**
   ```
   exports/{exportId}
   {
     projectId: string,
     userId: string,
     createdAt: timestamp,
     type: string, // "pdf" | "image" | "cad"
     url: string,
     name: string,
     size: number
   }
   ```

## Firestore Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // User profiles
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Projects
    match /projects/{projectId} {
      // Basic rules for Phase 1
      allow read: if request.auth != null && resource.data.ownerId == request.auth.uid;
      allow create: if request.auth != null && 
                     request.resource.data.ownerId == request.auth.uid &&
                     projectCountWithinLimits();
      allow update, delete: if request.auth != null && resource.data.ownerId == request.auth.uid;
      
      // Function to check if user is within project limits
      function projectCountWithinLimits() {
        let userDoc = get(/databases/$(database)/documents/users/$(request.auth.uid));
        let userProjects = query(/databases/$(database)/documents/projects).where("ownerId", "==", request.auth.uid).count();
        
        return (userDoc.data.subscription.tier == "premium" || userDoc.data.subscription.tier == "professional") ||
               (userDoc.data.subscription.tier == "free" && userProjects < 1);
      }
    }
    
    // Exports
    match /exports/{exportId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

## Integration with Existing App

1. **Update Project Creation Flow**
   - Modify HomeScreen to check authentication status
   - Add login/register prompts for unauthenticated users
   - Update project creation to save to Firestore when authenticated

2. **Modify Project List Screen**
   - Fetch projects from Firestore when authenticated
   - Fall back to local storage when offline
   - Add subscription tier indicators

3. **Enhance Project Detail Screen**
   - Add sharing options for authenticated users
   - Show premium features based on subscription status
   - Implement cloud backup indicators

4. **Update App Navigation**
   - Add authentication screens
   - Implement conditional rendering based on auth status
   - Add account management section
