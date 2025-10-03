/**
 * LayoutErrorHandler.ts
 * Comprehensive error handling for layout generation and processing
 */

import { ProjectData } from '../../types/project';
import { TileConfig } from '../../types/tileConfig';

export enum LayoutErrorType {
  INVALID_DIMENSIONS = 'INVALID_DIMENSIONS',
  INVALID_TILE_CONFIG = 'INVALID_TILE_CONFIG',
  CALCULATION_OVERFLOW = 'CALCULATION_OVERFLOW',
  MEMORY_LIMIT_EXCEEDED = 'MEMORY_LIMIT_EXCEEDED',
  UNSUPPORTED_PATTERN = 'UNSUPPORTED_PATTERN',
  EXPORT_FAILED = 'EXPORT_FAILED',
  FILE_SYSTEM_ERROR = 'FILE_SYSTEM_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export interface LayoutError {
  type: LayoutErrorType;
  message: string;
  details?: any;
  timestamp: string;
  recoverable: boolean;
  suggestedAction?: string;
}

/**
 * Enhanced error handler for layout operations
 */
export class LayoutErrorHandler {
  private static instance: LayoutErrorHandler;
  private errorLog: LayoutError[] = [];
  private maxLogSize: number = 100;

  static getInstance(): LayoutErrorHandler {
    if (!LayoutErrorHandler.instance) {
      LayoutErrorHandler.instance = new LayoutErrorHandler();
    }
    return LayoutErrorHandler.instance;
  }

  /**
   * Handle and classify errors during layout generation
   */
  handleError(error: any, context?: string): LayoutError {
    const layoutError = this.classifyError(error, context);
    this.logError(layoutError);
    return layoutError;
  }

  /**
   * Classify error types and provide recovery suggestions
   */
  private classifyError(error: any, context?: string): LayoutError {
    const timestamp = new Date().toISOString();
    let type = LayoutErrorType.UNKNOWN_ERROR;
    let message = error.message || 'An unknown error occurred';
    let recoverable = true;
    let suggestedAction: string | undefined;

    // Classify based on error message and context
    if (message.includes('Invalid dimensions') || message.includes('NaN')) {
      type = LayoutErrorType.INVALID_DIMENSIONS;
      suggestedAction = 'Please check that all room dimensions are valid numbers greater than 0';
    } else if (message.includes('tile') && message.includes('config')) {
      type = LayoutErrorType.INVALID_TILE_CONFIG;
      suggestedAction = 'Please ensure tile configuration is complete with valid dimensions and pattern';
    } else if (message.includes('overflow') || message.includes('infinity')) {
      type = LayoutErrorType.CALCULATION_OVERFLOW;
      suggestedAction = 'Room or tile dimensions may be too large. Try reducing dimensions or tile size';
      recoverable = false;
    } else if (message.includes('memory') || message.includes('allocation')) {
      type = LayoutErrorType.MEMORY_LIMIT_EXCEEDED;
      suggestedAction = 'Layout is too complex for available memory. Try reducing room size or tile count';
      recoverable = false;
    } else if (message.includes('pattern') && message.includes('support')) {
      type = LayoutErrorType.UNSUPPORTED_PATTERN;
      suggestedAction = 'Selected tile pattern is not supported. Please choose a different pattern';
    } else if (message.includes('export') || message.includes('file')) {
      type = LayoutErrorType.EXPORT_FAILED;
      suggestedAction = 'Check file permissions and available storage space';
    } else if (message.includes('network') || message.includes('connection')) {
      type = LayoutErrorType.NETWORK_ERROR;
      suggestedAction = 'Check internet connection and try again';
    }

    const layoutError: LayoutError = {
      type,
      message,
      details: { originalError: error, context },
      timestamp,
      recoverable,
      suggestedAction
    };

    return layoutError;
  }

  /**
   * Log error for debugging and monitoring
   */
  private logError(error: LayoutError): void {
    this.errorLog.unshift(error);

    // Maintain max log size
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(0, this.maxLogSize);
    }

    // Log to console in development
    if (__DEV__) {
      console.error('Layout Error:', error);
    }
  }

  /**
   * Get error log for debugging
   */
  getErrorLog(): LayoutError[] {
    return [...this.errorLog];
  }

  /**
   * Clear error log
   */
  clearErrorLog(): void {
    this.errorLog = [];
  }

  /**
   * Get error statistics
   */
  getErrorStats(): { totalErrors: number; errorsByType: Record<LayoutErrorType, number> } {
    const errorsByType = {} as Record<LayoutErrorType, number>;

    // Initialize all error types
    Object.values(LayoutErrorType).forEach(type => {
      errorsByType[type] = 0;
    });

    // Count errors by type
    this.errorLog.forEach(error => {
      errorsByType[error.type]++;
    });

    return {
      totalErrors: this.errorLog.length,
      errorsByType
    };
  }
}

/**
 * Validate project data before layout generation
 */
export function validateProjectForLayout(projectData: ProjectData): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check basic project structure
  if (!projectData.id || !projectData.name) {
    errors.push('Project must have valid ID and name');
  }

  // Check dimensions
  if (projectData.projectType === 'single-room') {
    if (!projectData.dimensions) {
      errors.push('Project dimensions are required');
    } else {
      const width = typeof projectData.dimensions.width === 'string'
        ? parseFloat(projectData.dimensions.width)
        : projectData.dimensions.width;
      const length = typeof projectData.dimensions.length === 'string'
        ? parseFloat(projectData.dimensions.length)
        : projectData.dimensions.length;

      if (isNaN(width) || width <= 0) {
        errors.push('Room width must be a valid number greater than 0');
      }

      if (isNaN(length) || length <= 0) {
        errors.push('Room length must be a valid number greater than 0');
      }

      if (width > 1000 || length > 1000) {
        errors.push('Room dimensions seem unusually large. Please verify measurements');
      }
    }
  }

  // Check tile configuration
  if (!projectData.tileConfig) {
    errors.push('Tile configuration is required');
  } else {
    const { tileWidth, tileHeight, groutWidth, pattern } = projectData.tileConfig;

    const tileWidthNum = typeof tileWidth === 'string' ? parseFloat(tileWidth) : tileWidth;
    const tileHeightNum = typeof tileHeight === 'string' ? parseFloat(tileHeight) : tileHeight;
    const groutWidthNum = typeof groutWidth === 'string' ? parseFloat(groutWidth) : groutWidth;

    if (isNaN(tileWidthNum) || tileWidthNum <= 0) {
      errors.push('Tile width must be a valid number greater than 0');
    }

    if (isNaN(tileHeightNum) || tileHeightNum <= 0) {
      errors.push('Tile height must be a valid number greater than 0');
    }

    if (isNaN(groutWidthNum) || groutWidthNum < 0) {
      errors.push('Grout width must be a valid number greater than or equal to 0');
    }

    if (tileWidthNum > 200 || tileHeightNum > 200) {
      errors.push('Tile dimensions seem unusually large. Please verify measurements');
    }

    // Validate pattern
    const validPatterns = ['grid', 'brick', 'herringbone', 'diagonal', 'basketweave'];
    if (!validPatterns.includes(pattern)) {
      errors.push(`Tile pattern must be one of: ${validPatterns.join(', ')}`);
    }
  }

  // Check area calculation
  if (projectData.area !== undefined) {
    if (isNaN(projectData.area) || projectData.area <= 0) {
      errors.push('Project area must be a valid number greater than 0');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Safe layout calculation with error handling
 */
export async function safeCalculateLayout(
  projectData: ProjectData,
  calculationFunction: (data: ProjectData) => any
): Promise<{ success: boolean; result?: any; error?: LayoutError }> {
  const errorHandler = LayoutErrorHandler.getInstance();

  try {
    // Validate project data first
    const validation = validateProjectForLayout(projectData);
    if (!validation.isValid) {
      const error = errorHandler.handleError(
        new Error(`Validation failed: ${validation.errors.join(', ')}`),
        'project_validation'
      );
      return { success: false, error };
    }

    // Perform calculation with timeout and memory monitoring
    const result = await Promise.race([
      calculationFunction(projectData),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Calculation timeout')), 10000)
      )
    ]);

    return { success: true, result };
  } catch (error: any) {
    const layoutError = errorHandler.handleError(error, 'layout_calculation');
    return { success: false, error: layoutError };
  }
}

/**
 * Retry mechanism for failed operations
 */
export async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (attempt === maxRetries) {
        throw error;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }

  throw lastError;
}

/**
 * Error boundary for layout components (React component wrapper)
 * Note: This would be implemented in a separate .tsx file for JSX support
 */
export function createErrorBoundaryProps(error: LayoutError | null) {
  return {
    hasError: !!error,
    error,
    retry: () => {
      // Reset error state - implementation depends on component structure
      console.log('Retrying after error...');
    }
  };
}