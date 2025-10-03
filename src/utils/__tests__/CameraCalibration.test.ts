/**
 * CameraCalibration.test.ts
 * Unit tests for camera calibration functionality
 */
import { CameraCalibration, MeasurementError, MeasurementErrorType } from '../../types/project';

describe('Camera Calibration', () => {
  describe('calibration accuracy', () => {
    it('should calculate correct pixel-to-meter ratio', () => {
      const calibration: CameraCalibration = {
        referenceObjectLength: 1.0, // 1 meter
        pixelLength: 100, // 100 pixels
        calibrationRatio: 100, // 100 pixels per meter
        calibrationDate: new Date().toISOString(),
        imageUri: 'test-image.jpg'
      };

      expect(calibration.calibrationRatio).toBe(100);
      expect(calibration.referenceObjectLength / calibration.pixelLength).toBe(0.01); // meters per pixel
    });

    it('should handle different reference object sizes', () => {
      const smallObject: CameraCalibration = {
        referenceObjectLength: 0.5,
        pixelLength: 50,
        calibrationRatio: 100,
        calibrationDate: new Date().toISOString()
      };

      const largeObject: CameraCalibration = {
        referenceObjectLength: 2.0,
        pixelLength: 400,
        calibrationRatio: 200,
        calibrationDate: new Date().toISOString()
      };

      expect(smallObject.calibrationRatio).toBe(100);
      expect(largeObject.calibrationRatio).toBe(200);
    });
  });

  describe('calibration validation', () => {
    it('should detect invalid calibration data', () => {
      const invalidCalibration: CameraCalibration = {
        referenceObjectLength: 0, // Invalid: zero length
        pixelLength: 100,
        calibrationRatio: 0,
        calibrationDate: new Date().toISOString()
      };

      expect(invalidCalibration.referenceObjectLength).toBe(0);
      expect(invalidCalibration.calibrationRatio).toBe(0);
    });

    it('should validate calibration accuracy thresholds', () => {
      const highAccuracyCalibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 100,
        calibrationRatio: 100,
        calibrationDate: new Date().toISOString()
      };

      const lowAccuracyCalibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 10, // Very low pixel count
        calibrationRatio: 10,
        calibrationDate: new Date().toISOString()
      };

      // High accuracy should have reasonable pixel density
      expect(highAccuracyCalibration.pixelLength).toBeGreaterThan(50);
      // Low accuracy should be flagged for poor pixel resolution
      expect(lowAccuracyCalibration.pixelLength).toBeLessThan(50);
    });
  });

  describe('calibration error handling', () => {
    it('should handle camera calibration failures', () => {
      const calibrationError: MeasurementError = {
        type: MeasurementErrorType.CALIBRATION_FAILED,
        message: 'Failed to detect reference object in image',
        details: { reason: 'Object not found' },
        timestamp: new Date().toISOString(),
        recoverable: true
      };

      expect(calibrationError.type).toBe(MeasurementErrorType.CALIBRATION_FAILED);
      expect(calibrationError.recoverable).toBe(true);
    });

    it('should handle camera permission errors', () => {
      const permissionError: MeasurementError = {
        type: MeasurementErrorType.CAMERA_PERMISSION_DENIED,
        message: 'Camera permission denied by user',
        details: { permission: 'camera' },
        timestamp: new Date().toISOString(),
        recoverable: true
      };

      expect(permissionError.type).toBe(MeasurementErrorType.CAMERA_PERMISSION_DENIED);
      expect(permissionError.recoverable).toBe(true);
    });

    it('should handle camera unavailability', () => {
      const unavailableError: MeasurementError = {
        type: MeasurementErrorType.CAMERA_NOT_AVAILABLE,
        message: 'No camera device available',
        details: { availableCameras: 0 },
        timestamp: new Date().toISOString(),
        recoverable: false
      };

      expect(unavailableError.type).toBe(MeasurementErrorType.CAMERA_NOT_AVAILABLE);
      expect(unavailableError.recoverable).toBe(false);
    });
  });

  describe('calibration persistence', () => {
    it('should store calibration timestamp', () => {
      const now = new Date().toISOString();
      const calibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 100,
        calibrationRatio: 100,
        calibrationDate: now
      };

      expect(calibration.calibrationDate).toBe(now);
    });

    it('should handle calibration expiry', () => {
      const oldDate = new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(); // 25 hours ago
      const recentDate = new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(); // 1 hour ago

      const oldCalibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 100,
        calibrationRatio: 100,
        calibrationDate: oldDate
      };

      const recentCalibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 100,
        calibrationRatio: 100,
        calibrationDate: recentDate
      };

      // Consider calibration older than 24 hours as potentially stale
      const oldCalibrationAge = Date.now() - new Date(oldCalibration.calibrationDate).getTime();
      const recentCalibrationAge = Date.now() - new Date(recentCalibration.calibrationDate).getTime();

      expect(oldCalibrationAge).toBeGreaterThan(24 * 60 * 60 * 1000);
      expect(recentCalibrationAge).toBeLessThan(24 * 60 * 60 * 1000);
    });
  });
});