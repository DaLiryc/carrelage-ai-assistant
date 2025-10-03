// Firebase mock for testing
export const mockAuth = {
  currentUser: null,
  onAuthStateChanged: jest.fn((auth, callback) => {
    // Immediately call with null user (not authenticated)
    callback(null);
    // Return unsubscribe function
    return jest.fn();
  }),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
  signOut: jest.fn(),
};

export const mockUser = {
  uid: 'test-user-id',
  email: 'test@example.com',
  displayName: 'Test User',
  emailVerified: true,
};

export const auth = mockAuth;