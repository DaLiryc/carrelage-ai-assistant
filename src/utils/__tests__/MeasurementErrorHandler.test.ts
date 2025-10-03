/**
 * MeasurementErrorHandler.test.ts
 * Unit tests for the MeasurementErrorHandler utility
 */
import { measurementErrorHandler } from '../MeasurementErrorHandler';
import { MeasurementErrorType } from '../../types/project';

describe('MeasurementErrorHandler', () => {
  beforeEach(() => {
    measurementErrorHandler.clearErrorHistory();
  });

  describe('Error Creation and Management', () => {
    it('should create errors with correct properties', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_PERMISSION_DENIED,
        'Camera permission denied',
        { userAgent: 'test' },
        true
      );

      expect(error.type).toBe(MeasurementErrorType.CAMERA_PERMISSION_DENIED);
      expect(error.message).toBe('Camera permission denied');
      expect(error.details).toEqual({ userAgent: 'test' });
      expect(error.recoverable).toBe(true);
      expect(error.timestamp).toBeDefined();
    });

    it('should add errors to history', () => {
      const error1 = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_CAPTURE_FAILED,
        'Test error 1'
      );

      const error2 = measurementErrorHandler.createError(
        MeasurementErrorType.INVALID_REFERENCE_OBJECT,
        'Test error 2'
      );

      const stats = measurementErrorHandler.getErrorStatistics();
      expect(stats.totalErrors).toBe(2);
      expect(stats.recentErrors).toHaveLength(2);
      expect(stats.recentErrors[0]).toEqual(error1);
      expect(stats.recentErrors[1]).toEqual(error2);
    });

    it('should clear error history', () => {
      measurementErrorHandler.createError(
        MeasurementErrorType.CALIBRATION_FAILED,
        'Test error'
      );

      expect(measurementErrorHandler.getErrorStatistics().totalErrors).toBe(1);

      measurementErrorHandler.clearErrorHistory();
      expect(measurementErrorHandler.getErrorStatistics().totalErrors).toBe(0);
    });
  });

  describe('User-Friendly Messages', () => {
    it('should provide appropriate messages for each error type', () => {
      const cameraError = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_PERMISSION_DENIED,
        'Raw error message'
      );

      const message = measurementErrorHandler.getUserFriendlyMessage(cameraError);
      expect(message).toContain('Camera access is required');
      expect(message).toContain('enable camera permissions');
    });

    it('should handle camera unavailability', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_NOT_AVAILABLE,
        'Camera not found'
      );

      const message = measurementErrorHandler.getUserFriendlyMessage(error);
      expect(message).toContain('not available');
      expect(message).toContain('manual measurement');
    });

    it('should handle calibration failures', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.CALIBRATION_FAILED,
        'Calibration computation failed'
      );

      const message = measurementErrorHandler.getUserFriendlyMessage(error);
      expect(message).toContain('calibration failed');
      expect(message).toContain('reference object');
    });

    it('should handle storage errors', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.STORAGE_ERROR,
        'Disk full'
      );

      const message = measurementErrorHandler.getUserFriendlyMessage(error);
      expect(message).toContain('save measurement data');
      expect(message).toContain('storage');
    });
  });

  describe('Recovery Suggestions', () => {
    it('should provide actionable recovery suggestions', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_PERMISSION_DENIED,
        'Permission denied'
      );

      const suggestions = measurementErrorHandler.getRecoverySuggestions(error);
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions[0]).toContain('Settings');
      expect(suggestions[1]).toContain('Enable');
    });

    it('should suggest manual entry for camera unavailable', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_NOT_AVAILABLE,
        'No camera'
      );

      const suggestions = measurementErrorHandler.getRecoverySuggestions(error);
      expect(suggestions.some(s => s.includes('Manual Entry'))).toBe(true);
    });

    it('should provide lighting suggestions for capture failures', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_CAPTURE_FAILED,
        'Capture failed'
      );

      const suggestions = measurementErrorHandler.getRecoverySuggestions(error);
      expect(suggestions.some(s => s.includes('lighting'))).toBe(true);
      expect(suggestions.some(s => s.includes('steady'))).toBe(true);
    });

    it('should suggest reference object improvements', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.INVALID_REFERENCE_OBJECT,
        'Invalid reference'
      );

      const suggestions = measurementErrorHandler.getRecoverySuggestions(error);
      expect(suggestions.some(s => s.includes('clearly visible'))).toBe(true);
      expect(suggestions.some(s => s.includes('known dimensions'))).toBe(true);
    });
  });

  describe('Error Classification', () => {
    it('should correctly identify recoverable errors', () => {
      const recoverableError = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_CAPTURE_FAILED,
        'Recoverable error'
      );

      const nonRecoverableError = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_NOT_AVAILABLE,
        'Non-recoverable error',
        {},
        false
      );

      expect(measurementErrorHandler.isRecoverable(recoverableError)).toBe(true);
      expect(measurementErrorHandler.isRecoverable(nonRecoverableError)).toBe(false);
    });

    it('should classify camera errors as recoverable', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_PERMISSION_DENIED,
        'Permission error'
      );

      expect(measurementErrorHandler.isRecoverable(error)).toBe(true);
    });

    it('should classify storage errors as recoverable', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.STORAGE_ERROR,
        'Storage error'
      );

      expect(measurementErrorHandler.isRecoverable(error)).toBe(true);
    });
  });

  describe('Measurement Accuracy Validation', () => {
    it('should detect accurate measurements', () => {
      const validation = measurementErrorHandler.validateMeasurementAccuracy(
        500, // Good pixel length
        5,   // 5 pixels per cm
        100  // 100cm reference
      );

      expect(validation.isAccurate).toBe(true);
      expect(validation.confidence).toBeGreaterThan(0.8);
      expect(validation.issues).toHaveLength(0);
    });

    it('should detect small measurements as inaccurate', () => {
      const validation = measurementErrorHandler.validateMeasurementAccuracy(
        5,   // Too small pixel length
        5,   // 5 pixels per cm
        100  // 100cm reference
      );

      expect(validation.isAccurate).toBe(false);
      expect(validation.confidence).toBeLessThan(0.8);
      expect(validation.issues.length).toBeGreaterThan(0);
      expect(validation.issues[0]).toContain('too small');
    });

    it('should detect large measurements as potentially inaccurate', () => {
      const validation = measurementErrorHandler.validateMeasurementAccuracy(
        5000, // Too large pixel length
        5,    // 5 pixels per cm
        100   // 100cm reference
      );

      expect(validation.isAccurate).toBe(false);
      expect(validation.confidence).toBeLessThan(0.9);
      expect(validation.issues.some(issue => issue.includes('too large'))).toBe(true);
    });

    it('should detect calibration deviations', () => {
      const validation = measurementErrorHandler.validateMeasurementAccuracy(
        1000, // Measured pixels
        5,    // Expected 5 pixels per cm
        100   // 100cm reference (should be 500 pixels)
      );

      expect(validation.isAccurate).toBe(false);
      expect(validation.issues.some(issue => issue.includes('calibration'))).toBe(true);
    });

    it('should calculate confidence scores correctly', () => {
      const goodValidation = measurementErrorHandler.validateMeasurementAccuracy(
        500, 5, 100
      );

      const badValidation = measurementErrorHandler.validateMeasurementAccuracy(
        5, 5, 100
      );

      expect(goodValidation.confidence).toBeGreaterThan(badValidation.confidence);
      expect(goodValidation.confidence).toBe(1.0);
      expect(badValidation.confidence).toBeLessThan(1.0);
    });
  });

  describe('Error Statistics', () => {
    it('should track errors by type', () => {
      measurementErrorHandler.createError(MeasurementErrorType.CAMERA_CAPTURE_FAILED, 'Error 1');
      measurementErrorHandler.createError(MeasurementErrorType.CAMERA_CAPTURE_FAILED, 'Error 2');
      measurementErrorHandler.createError(MeasurementErrorType.CALIBRATION_FAILED, 'Error 3');

      const stats = measurementErrorHandler.getErrorStatistics();
      expect(stats.totalErrors).toBe(3);
      expect(stats.errorsByType[MeasurementErrorType.CAMERA_CAPTURE_FAILED]).toBe(2);
      expect(stats.errorsByType[MeasurementErrorType.CALIBRATION_FAILED]).toBe(1);
    });

    it('should limit recent errors to 10', () => {
      // Create 15 errors
      for (let i = 0; i < 15; i++) {
        measurementErrorHandler.createError(
          MeasurementErrorType.MEASUREMENT_INACCURATE,
          `Error ${i}`
        );
      }

      const stats = measurementErrorHandler.getErrorStatistics();
      expect(stats.totalErrors).toBe(15);
      expect(stats.recentErrors).toHaveLength(10);
    });
  });

  describe('Error Type Coverage', () => {
    it('should handle all measurement error types', () => {
      const errorTypes = Object.values(MeasurementErrorType);

      errorTypes.forEach(errorType => {
        const error = measurementErrorHandler.createError(errorType, 'Test error');
        expect(error.type).toBe(errorType);

        const message = measurementErrorHandler.getUserFriendlyMessage(error);
        expect(typeof message).toBe('string');
        expect(message.length).toBeGreaterThan(0);

        const suggestions = measurementErrorHandler.getRecoverySuggestions(error);
        expect(Array.isArray(suggestions)).toBe(true);
      });
    });
  });
});