/**
 * Simple logger utility for application debugging
 */

// Log levels
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

// Current log level - can be configured based on environment
const currentLogLevel = process.env.NODE_ENV === 'production' ? LogLevel.ERROR : LogLevel.DEBUG;

/**
 * Logger hook that returns logging functions
 * @param componentName - Name of the component using the logger
 */
export const useLogger = (componentName: string) => {
  return {
    /**
     * Log a debug message
     */
    debug: (message: string, ...args: any[]) => {
      if (currentLogLevel <= LogLevel.DEBUG) {
        console.debug(`[${componentName}] ${message}`, ...args);
      }
    },
    
    /**
     * Log an info message
     */
    log: (message: string, ...args: any[]) => {
      if (currentLogLevel <= LogLevel.INFO) {
        console.log(`[${componentName}] ${message}`, ...args);
      }
    },
    
    /**
     * Log an info message (alias for log)
     */
    info: (message: string, ...args: any[]) => {
      if (currentLogLevel <= LogLevel.INFO) {
        console.log(`[${componentName}] ${message}`, ...args);
      }
    },
    
    /**
     * Log a warning message
     */
    warn: (message: string, ...args: any[]) => {
      if (currentLogLevel <= LogLevel.WARN) {
        console.warn(`[${componentName}] ${message}`, ...args);
      }
    },
    
    /**
     * Log an error message
     */
    error: (message: string, ...args: any[]) => {
      if (currentLogLevel <= LogLevel.ERROR) {
        console.error(`[${componentName}] ${message}`, ...args);
      }
    },
  };
};

export default useLogger; 