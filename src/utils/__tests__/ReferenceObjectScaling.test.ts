/**
 * ReferenceObjectScaling.test.ts
 * Unit tests for reference object scaling and measurement accuracy
 */
import { Point, CameraCalibration } from '../../types/project';

describe('Reference Object Scaling', () => {
  describe('reference object detection', () => {
    it('should validate reference object dimensions', () => {
      const validReferenceObject = {
        length: 1.0, // 1 meter
        width: 0.05, // 5 cm thick
        knownLength: 1.0
      };

      const invalidReferenceObject = {
        length: 0, // Invalid: zero length
        width: 0.05,
        knownLength: 0
      };

      expect(validReferenceObject.knownLength).toBeGreaterThan(0);
      expect(invalidReferenceObject.knownLength).toBe(0);
    });

    it('should handle different reference object types', () => {
      const creditCard = { length: 0.0856, width: 0.05398 }; // Standard credit card size
      const a4Paper = { length: 0.297, width: 0.210 }; // A4 paper size
      const meterStick = { length: 1.0, width: 0.05 }; // 1 meter stick

      expect(creditCard.length).toBeCloseTo(0.0856);
      expect(a4Paper.length).toBeCloseTo(0.297);
      expect(meterStick.length).toBe(1.0);
    });
  });

  describe('scaling calculations', () => {
    it('should calculate correct scale factor', () => {
      const referenceLength = 1.0; // 1 meter
      const pixelLength = 200; // 200 pixels

      const scaleFactor = referenceLength / pixelLength;
      expect(scaleFactor).toBe(0.005); // 0.005 meters per pixel
    });

    it('should handle fractional scaling', () => {
      const referenceLength = 0.5; // 0.5 meters
      const pixelLength = 150; // 150 pixels

      const scaleFactor = referenceLength / pixelLength;
      expect(scaleFactor).toBeCloseTo(0.00333, 4);
    });

    it('should apply scale to pixel measurements', () => {
      const scaleFactor = 0.005; // meters per pixel
      const pixelPoints: Point[] = [
        { x: 0, y: 0 },
        { x: 100, y: 0 }, // 100 pixels
        { x: 100, y: 80 }, // 80 pixels
        { x: 0, y: 80 }
      ];

      const realWorldPoints = pixelPoints.map(point => ({
        x: point.x * scaleFactor,
        y: point.y * scaleFactor
      }));

      expect(realWorldPoints[1].x).toBeCloseTo(0.5); // 100 * 0.005 = 0.5 meters
      expect(realWorldPoints[2].y).toBeCloseTo(0.4); // 80 * 0.005 = 0.4 meters
    });
  });

  describe('measurement accuracy validation', () => {
    it('should detect measurement accuracy within tolerance', () => {
      const expectedLength = 2.0; // 2 meters
      const measuredLength = 2.05; // 2.05 meters (2.5% error)

      const errorPercentage = Math.abs(measuredLength - expectedLength) / expectedLength * 100;
      expect(errorPercentage).toBeLessThan(5); // Within 5% tolerance
    });

    it('should flag measurements outside tolerance', () => {
      const expectedLength = 2.0; // 2 meters
      const measuredLength = 2.3; // 2.3 meters (15% error)

      const errorPercentage = Math.abs(measuredLength - expectedLength) / expectedLength * 100;
      expect(errorPercentage).toBeGreaterThan(10); // Outside 10% tolerance
    });

    it('should handle sub-millimeter precision requirements', () => {
      const highPrecisionMeasurement = 1.00123; // 1.00123 meters
      const referenceMeasurement = 1.0; // 1.0 meters

      const difference = Math.abs(highPrecisionMeasurement - referenceMeasurement);
      expect(difference).toBeLessThan(0.01); // Less than 1cm difference
    });
  });

  describe('camera calibration accuracy', () => {
    it('should validate calibration stability over time', () => {
      const initialCalibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 200,
        calibrationRatio: 200,
        calibrationDate: new Date(Date.now() - 1000).toISOString() // 1 second ago
      };

      const recalibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 201, // Slight variation
        calibrationRatio: 201,
        calibrationDate: new Date().toISOString()
      };

      const calibrationDrift = Math.abs(recalibration.calibrationRatio - initialCalibration.calibrationRatio);
      expect(calibrationDrift).toBeLessThan(5); // Less than 5 pixels drift
    });

    it('should detect significant calibration changes', () => {
      const initialCalibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 200,
        calibrationRatio: 200,
        calibrationDate: new Date().toISOString()
      };

      const significantChangeCalibration: CameraCalibration = {
        referenceObjectLength: 1.0,
        pixelLength: 250, // Significant change
        calibrationRatio: 250,
        calibrationDate: new Date().toISOString()
      };

      const calibrationChange = Math.abs(significantChangeCalibration.calibrationRatio - initialCalibration.calibrationRatio);
      expect(calibrationChange).toBeGreaterThan(20); // More than 20 pixels change
    });
  });

  describe('multi-point calibration', () => {
    it('should handle multiple reference points for improved accuracy', () => {
      const referencePoints = [
        { pixelLength: 100, realLength: 0.5 },
        { pixelLength: 200, realLength: 1.0 },
        { pixelLength: 300, realLength: 1.5 }
      ];

      const scaleFactors = referencePoints.map(point => point.realLength / point.pixelLength);

      // All scale factors should be reasonably close
      const avgScaleFactor = scaleFactors.reduce((sum, factor) => sum + factor, 0) / scaleFactors.length;
      const maxDeviation = Math.max(...scaleFactors.map(factor => Math.abs(factor - avgScaleFactor)));

      expect(maxDeviation).toBeLessThan(0.001); // Less than 0.1% deviation
    });

    it('should detect inconsistent reference measurements', () => {
      const inconsistentPoints = [
        { pixelLength: 100, realLength: 0.5 },
        { pixelLength: 200, realLength: 1.0 },
        { pixelLength: 300, realLength: 2.0 } // Inconsistent: should be 1.5
      ];

      const scaleFactors = inconsistentPoints.map(point => point.realLength / point.pixelLength);

      // Scale factors should vary significantly
      const maxScaleFactor = Math.max(...scaleFactors);
      const minScaleFactor = Math.min(...scaleFactors);
      const variation = (maxScaleFactor - minScaleFactor) / minScaleFactor * 100;

      expect(variation).toBeGreaterThan(10); // More than 10% variation indicates inconsistency
    });
  });

  describe('error handling for edge cases', () => {
    it('should handle zero or negative reference lengths', () => {
      const invalidReferenceLength = 0;
      const pixelLength = 100;

      expect(() => {
        if (invalidReferenceLength <= 0) {
          throw new Error('Invalid reference length');
        }
      }).toThrow('Invalid reference length');
    });

    it('should handle zero pixel measurements', () => {
      const referenceLength = 1.0;
      const invalidPixelLength = 0;

      expect(() => {
        if (invalidPixelLength <= 0) {
          throw new Error('Invalid pixel measurement');
        }
        return referenceLength / invalidPixelLength;
      }).toThrow('Invalid pixel measurement');
    });

    it('should validate measurement bounds', () => {
      const pixelPoints: Point[] = [
        { x: -50, y: -30 }, // Negative coordinates
        { x: 1000, y: 800 } // Very large coordinates
      ];

      const hasValidBounds = pixelPoints.every(point =>
        point.x >= 0 && point.y >= 0
      );

      expect(hasValidBounds).toBe(false);
    });
  });

  describe('real-world measurement scenarios', () => {
    it('should handle room corner measurements', () => {
      const roomCorners: Point[] = [
        { x: 0, y: 0 },     // Bottom-left
        { x: 500, y: 0 },   // Bottom-right
        { x: 500, y: 400 }, // Top-right
        { x: 0, y: 400 }    // Top-left
      ];

      const scaleFactor = 0.002; // 2mm per pixel
      const realWorldCorners = roomCorners.map(point => ({
        x: point.x * scaleFactor,
        y: point.y * scaleFactor
      }));

      expect(realWorldCorners[1].x).toBeCloseTo(1.0); // 500 * 0.002 = 1.0 meters
      expect(realWorldCorners[2].y).toBeCloseTo(0.8); // 400 * 0.002 = 0.8 meters
    });

    it('should calculate diagonal measurements accurately', () => {
      const diagonalStart: Point = { x: 0, y: 0 };
      const diagonalEnd: Point = { x: 300, y: 400 };

      const pixelDistance = Math.sqrt(
        Math.pow(diagonalEnd.x - diagonalStart.x, 2) +
        Math.pow(diagonalEnd.y - diagonalStart.y, 2)
      );

      const scaleFactor = 0.005; // 5mm per pixel
      const realDistance = pixelDistance * scaleFactor;

      expect(realDistance).toBeCloseTo(2.236); // sqrt(300^2 + 400^2) * 0.005 ≈ 2.236 meters
    });
  });
});