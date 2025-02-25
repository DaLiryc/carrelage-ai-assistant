/**
 * Web polyfill for React Native Platform
 */

const Platform = {
  OS: 'web',
  select: (obj) => {
    if (obj.web) {
      return obj.web;
    } else if (obj.default) {
      return obj.default;
    }
    return undefined;
  },
  Version: 1,
};

export default Platform; 