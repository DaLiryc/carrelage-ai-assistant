import { MeasurementError, MeasurementErrorType } from '../types/project';

/**
 * MeasurementErrorHandler - Comprehensive error handling for measurement operations
 * Provides error classification, recovery suggestions, and user-friendly error messages
 */
export class MeasurementErrorHandler {
  private static instance: MeasurementErrorHandler;
  private errorHistory: MeasurementError[] = [];

  private constructor() {}

  public static getInstance(): MeasurementErrorHandler {
    if (!MeasurementErrorHandler.instance) {
      MeasurementErrorHandler.instance = new MeasurementErrorHandler();
    }
    return MeasurementErrorHandler.instance;
  }

  /**
   * Creates a new measurement error and adds it to the error history
   */
  public createError(
    type: MeasurementErrorType,
    message: string,
    details?: any,
    recoverable: boolean = true
  ): MeasurementError {
    const error: MeasurementError = {
      type,
      message,
      details,
      timestamp: new Date().toISOString(),
      recoverable,
    };

    this.errorHistory.push(error);
    console.error('Measurement Error:', error);

    return error;
  }

  /**
   * Gets user-friendly error message based on error type
   */
  public getUserFriendlyMessage(error: MeasurementError): string {
    switch (error.type) {
      case MeasurementErrorType.CAMERA_PERMISSION_DENIED:
        return 'Camera access is required for measurements. Please enable camera permissions in your device settings and try again.';

      case MeasurementErrorType.CAMERA_NOT_AVAILABLE:
        return 'Camera is not available on this device. Please use manual measurement entry instead.';

      case MeasurementErrorType.CAMERA_CAPTURE_FAILED:
        return 'Failed to capture image. Please ensure good lighting conditions and try again.';

      case MeasurementErrorType.INVALID_REFERENCE_OBJECT:
        return 'The reference object measurement seems inaccurate. Please ensure you measure a clearly visible object with known dimensions.';

      case MeasurementErrorType.IRREGULAR_SHAPE_TOO_COMPLEX:
        return 'The room shape is too complex. Please try with fewer points (3-8 points recommended) or use manual measurement.';

      case MeasurementErrorType.CALIBRATION_FAILED:
        return 'Camera calibration failed. Please ensure the reference object is clearly visible and measured accurately.';

      case MeasurementErrorType.MEASUREMENT_INACCURATE:
        return 'Measurement may be inaccurate due to poor image quality or lighting. Please retake the measurement in better conditions.';

      case MeasurementErrorType.STORAGE_ERROR:
        return 'Failed to save measurement data. Please check your device storage and try again.';

      case MeasurementErrorType.NETWORK_ERROR:
        return 'Network error occurred. Measurement data will be saved locally and synced when connection is restored.';

      default:
        return error.message || 'An unexpected error occurred during measurement.';
    }
  }

  /**
   * Gets recovery suggestions based on error type
   */
  public getRecoverySuggestions(error: MeasurementError): string[] {
    switch (error.type) {
      case MeasurementErrorType.CAMERA_PERMISSION_DENIED:
        return [
          'Go to device Settings > Apps > [App Name] > Permissions',
          'Enable Camera permission',
          'Restart the app and try again'
        ];

      case MeasurementErrorType.CAMERA_NOT_AVAILABLE:
        return [
          'Use the "Manual Entry" option instead',
          'Enter room dimensions manually using a measuring tape'
        ];

      case MeasurementErrorType.CAMERA_CAPTURE_FAILED:
        return [
          'Ensure good lighting conditions',
          'Clean the camera lens',
          'Hold the device steady when capturing',
          'Try again in a different environment'
        ];

      case MeasurementErrorType.INVALID_REFERENCE_OBJECT:
        return [
          'Choose a clearly visible reference object',
          'Measure an object with known dimensions (e.g., door width, tile size)',
          'Ensure the object edges are clearly visible in the image'
        ];

      case MeasurementErrorType.IRREGULAR_SHAPE_TOO_COMPLEX:
        return [
          'Reduce the number of points (use 3-8 points)',
          'Simplify the room shape for measurement',
          'Consider measuring rectangular sections separately',
          'Use manual measurement for complex shapes'
        ];

      case MeasurementErrorType.CALIBRATION_FAILED:
        return [
          'Ensure the reference object is parallel to the camera',
          'Measure a larger, more visible reference object',
          'Check that the reference object dimensions are accurate'
        ];

      case MeasurementErrorType.MEASUREMENT_INACCURATE:
        return [
          'Improve lighting conditions',
          'Ensure the camera is level and steady',
          'Move closer to the object being measured',
          'Use a more distinct reference object'
        ];

      case MeasurementErrorType.STORAGE_ERROR:
        return [
          'Free up device storage space',
          'Check if the app has storage permissions',
          'Restart the device and try again'
        ];

      case MeasurementErrorType.NETWORK_ERROR:
        return [
          'Check your internet connection',
          'Measurement data is saved locally',
          'Data will sync when connection is restored'
        ];

      default:
        return [
          'Try restarting the measurement process',
          'Use manual entry if camera measurement fails',
          'Contact support if the issue persists'
        ];
    }
  }

  /**
   * Determines if an error is recoverable
   */
  public isRecoverable(error: MeasurementError): boolean {
    return error.recoverable;
  }

  /**
   * Gets error statistics for debugging
   */
  public getErrorStatistics(): {
    totalErrors: number;
    errorsByType: Record<MeasurementErrorType, number>;
    recentErrors: MeasurementError[];
  } {
    const errorsByType: Record<MeasurementErrorType, number> = Object.values(MeasurementErrorType).reduce(
      (acc, type) => ({ ...acc, [type]: 0 }),
      {} as Record<MeasurementErrorType, number>
    );

    this.errorHistory.forEach(error => {
      errorsByType[error.type]++;
    });

    return {
      totalErrors: this.errorHistory.length,
      errorsByType,
      recentErrors: this.errorHistory.slice(-10), // Last 10 errors
    };
  }

  /**
   * Clears error history
   */
  public clearErrorHistory(): void {
    this.errorHistory = [];
  }

  /**
   * Validates measurement accuracy based on calibration data
   */
  public validateMeasurementAccuracy(
    pixelLength: number,
    calibrationRatio: number,
    referenceObjectLength: number
  ): { isAccurate: boolean; confidence: number; issues: string[] } {
    const issues: string[] = [];
    let confidence = 1.0;

    // Check if pixel length is reasonable
    if (pixelLength < 10) {
      issues.push('Measured distance too small - ensure reference object is clearly visible');
      confidence -= 0.3;
    }

    if (pixelLength > 2000) {
      issues.push('Measured distance too large - move closer to the reference object');
      confidence -= 0.2;
    }

    // Check calibration ratio consistency
    const expectedPixelLength = referenceObjectLength * calibrationRatio;
    const deviation = Math.abs(pixelLength - expectedPixelLength) / expectedPixelLength;

    if (deviation > 0.5) {
      issues.push('Calibration may be inaccurate - remeasure the reference object');
      confidence -= 0.4;
    } else if (deviation > 0.2) {
      issues.push('Minor calibration deviation detected');
      confidence -= 0.1;
    }

    return {
      isAccurate: confidence > 0.6,
      confidence: Math.max(0, confidence),
      issues,
    };
  }
}

// Export singleton instance
export const measurementErrorHandler = MeasurementErrorHandler.getInstance();