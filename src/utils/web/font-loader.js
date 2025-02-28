/**
 * Font loader polyfill for web
 * This loads fallback system fonts to prevent rendering issues if custom fonts are missing
 */

// Create a stylesheet to add font face fallbacks
const createFontFaces = () => {
  const style = document.createElement('style');
  style.type = 'text/css';
  
  // Add Inter font family fallbacks
  style.appendChild(document.createTextNode(`
    @font-face {
      font-family: 'Inter-Regular';
      src: local('Inter'), local('Inter-Regular'), local('Roboto'), local('Helvetica Neue'), local('Arial'), sans-serif;
      font-weight: 400;
      font-style: normal;
    }
    
    @font-face {
      font-family: 'Inter-Medium';
      src: local('Inter Medium'), local('Inter-Medium'), local('Roboto Medium'), local('Helvetica Neue Medium'), local('Arial'), sans-serif;
      font-weight: 500;
      font-style: normal;
    }
    
    @font-face {
      font-family: 'Inter-SemiBold';
      src: local('Inter SemiBold'), local('Inter-SemiBold'), local('Roboto Medium'), local('Helvetica Neue Bold'), local('Arial Bold'), sans-serif;
      font-weight: 600;
      font-style: normal;
    }
    
    @font-face {
      font-family: 'Inter-Bold';
      src: local('Inter Bold'), local('Inter-Bold'), local('Roboto Bold'), local('Helvetica Neue Bold'), local('Arial Bold'), sans-serif;
      font-weight: 700;
      font-style: normal;
    }
  `));
  
  document.head.appendChild(style);
};

// Load the font faces
createFontFaces();

// No exports needed, this just runs when imported
export default {}; 