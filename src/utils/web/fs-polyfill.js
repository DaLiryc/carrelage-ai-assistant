/**
 * Web polyfill for react-native-fs
 * This provides mock implementations of the RNFS functions used in the app
 */

// Mock file system using localStorage
const mockFileSystem = {
  // Save data to localStorage
  writeFile: (path, data, encoding) => {
    return new Promise((resolve, reject) => {
      try {
        localStorage.setItem(`file:${path}`, data);
        resolve(true);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Read data from localStorage
  readFile: (path, encoding) => {
    return new Promise((resolve, reject) => {
      try {
        const data = localStorage.getItem(`file:${path}`);
        if (data === null) {
          reject(new Error(`File not found: ${path}`));
        } else {
          resolve(data);
        }
      } catch (error) {
        reject(error);
      }
    });
  },

  // Check if file exists in localStorage
  exists: (path) => {
    return new Promise((resolve) => {
      resolve(localStorage.getItem(`file:${path}`) !== null);
    });
  },

  // Delete file from localStorage
  unlink: (path) => {
    return new Promise((resolve, reject) => {
      try {
        localStorage.removeItem(`file:${path}`);
        resolve(true);
      } catch (error) {
        reject(error);
      }
    });
  },

  // Create directory (no-op in web)
  mkdir: (path) => {
    return Promise.resolve(true);
  },

  // Document directory path (mock for web)
  DocumentDirectoryPath: '/documents',
  
  // Picture directory path (mock for web)
  PicturesDirectoryPath: '/pictures',
};

export default mockFileSystem; 