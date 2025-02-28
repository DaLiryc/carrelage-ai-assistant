/**
 * AsyncStorage polyfill for React Native Web
 * This provides a web implementation of @react-native-async-storage/async-storage
 * using the browser's localStorage
 */

// Create mock AsyncStorage
const AsyncStorage = {
  // Store a string value
  setItem: (key, value) => {
    return new Promise((resolve, reject) => {
      try {
        localStorage.setItem(key, value);
        resolve(null);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Get a string value
  getItem: (key) => {
    return new Promise((resolve, reject) => {
      try {
        const value = localStorage.getItem(key);
        resolve(value);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Remove a value
  removeItem: (key) => {
    return new Promise((resolve, reject) => {
      try {
        localStorage.removeItem(key);
        resolve(null);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Get all keys
  getAllKeys: () => {
    return new Promise((resolve, reject) => {
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          keys.push(localStorage.key(i));
        }
        resolve(keys);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Multiple set items
  multiSet: (keyValuePairs) => {
    return new Promise((resolve, reject) => {
      try {
        keyValuePairs.forEach(([key, value]) => {
          localStorage.setItem(key, value);
        });
        resolve(null);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Multiple get items
  multiGet: (keys) => {
    return new Promise((resolve, reject) => {
      try {
        const result = keys.map(key => [key, localStorage.getItem(key)]);
        resolve(result);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Multiple remove items
  multiRemove: (keys) => {
    return new Promise((resolve, reject) => {
      try {
        keys.forEach(key => localStorage.removeItem(key));
        resolve(null);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Clear all items
  clear: () => {
    return new Promise((resolve, reject) => {
      try {
        localStorage.clear();
        resolve(null);
      } catch (error) {
        reject(error);
      }
    });
  },
};

export default AsyncStorage; 