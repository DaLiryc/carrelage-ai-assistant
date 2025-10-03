// Firebase Auth mock for testing
const mockAuth = {
  currentUser: null,
};

const mockUser = {
  uid: 'test-user-id',
  email: 'test@example.com',
  displayName: 'Test User',
  emailVerified: true,
};

export const auth = mockAuth;

export const onAuthStateChanged = jest.fn((auth, callback) => {
  // Immediately call with null user (not authenticated)
  callback(null);
  // Return unsubscribe function
  return jest.fn();
});

export const signInWithEmailAndPassword = jest.fn().mockResolvedValue({
  user: { ...mockUser, uid: 'login-user-id' }
});

export const createUserWithEmailAndPassword = jest.fn().mockResolvedValue({
  user: { ...mockUser, uid: 'register-user-id' }
});

export const sendPasswordResetEmail = jest.fn().mockResolvedValue();

export const signOut = jest.fn().mockResolvedValue();