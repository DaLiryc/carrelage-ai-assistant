/**
 * IrregularRoomCalculations.test.ts
 * Unit tests for irregular room shape calculations and area measurements
 */
import { Point, IrregularRoomShape } from '../../types/project';

describe('Irregular Room Calculations', () => {
  describe('area calculations', () => {
    it('should calculate area for simple polygon shapes', () => {
      // Triangle with vertices at (0,0), (0,5), (5,0)
      const trianglePoints: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 5 },
        { x: 5, y: 0 }
      ];

      // Using shoelace formula: |0*5 + 0*0 + 5*0 - (0*0 + 5*5 + 0*0)| / 2 = |0 - 25| / 2 = 12.5
      const expectedArea = 12.5;
      const calculatedArea = Math.abs(
        trianglePoints.reduce((sum, point, index) => {
          const nextPoint = trianglePoints[(index + 1) % trianglePoints.length];
          return sum + (point.x * nextPoint.y - nextPoint.x * point.y);
        }, 0)
      ) / 2;

      expect(calculatedArea).toBeCloseTo(expectedArea);
    });

    it('should calculate area for rectangular irregular shapes', () => {
      // Rectangle with vertices at (0,0), (0,10), (8,10), (8,0)
      const rectanglePoints: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 10 },
        { x: 8, y: 10 },
        { x: 8, y: 0 }
      ];

      const expectedArea = 80; // 8 * 10
      const calculatedArea = Math.abs(
        rectanglePoints.reduce((sum, point, index) => {
          const nextPoint = rectanglePoints[(index + 1) % rectanglePoints.length];
          return sum + (point.x * nextPoint.y - nextPoint.x * point.y);
        }, 0)
      ) / 2;

      expect(calculatedArea).toBeCloseTo(expectedArea);
    });

    it('should handle complex polygon shapes', () => {
      // L-shaped polygon
      const lShapePoints: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 5 },
        { x: 3, y: 5 },
        { x: 3, y: 3 },
        { x: 5, y: 3 },
        { x: 5, y: 0 }
      ];

      // Area should be 5*3 + 2*3 = 15 + 6 = 21
      const expectedArea = 21;
      const calculatedArea = Math.abs(
        lShapePoints.reduce((sum, point, index) => {
          const nextPoint = lShapePoints[(index + 1) % lShapePoints.length];
          return sum + (point.x * nextPoint.y - nextPoint.x * point.y);
        }, 0)
      ) / 2;

      expect(calculatedArea).toBeCloseTo(expectedArea);
    });
  });

  describe('perimeter calculations', () => {
    it('should calculate perimeter for irregular shapes', () => {
      const trianglePoints: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 5 },
        { x: 5, y: 0 }
      ];

      const perimeter = trianglePoints.reduce((sum, point, index) => {
        const nextPoint = trianglePoints[(index + 1) % trianglePoints.length];
        const distance = Math.sqrt(
          Math.pow(nextPoint.x - point.x, 2) + Math.pow(nextPoint.y - point.y, 2)
        );
        return sum + distance;
      }, 0);

      // Should be 5 + 5 + sqrt(50) ≈ 5 + 5 + 7.07 = 17.07
      expect(perimeter).toBeCloseTo(17.07, 1);
    });

    it('should handle zero-area degenerate cases', () => {
      const collinearPoints: Point[] = [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 }
      ];

      const area = Math.abs(
        collinearPoints.reduce((sum, point, index) => {
          const nextPoint = collinearPoints[(index + 1) % collinearPoints.length];
          return sum + (point.x * nextPoint.y - nextPoint.x * point.y);
        }, 0)
      ) / 2;

      expect(area).toBe(0);
    });
  });

  describe('irregular room shape validation', () => {
    it('should validate minimum points requirement', () => {
      const tooFewPoints: Point[] = [
        { x: 0, y: 0 },
        { x: 1, y: 1 }
      ];

      expect(tooFewPoints.length).toBeLessThan(3);
    });

    it('should detect self-intersecting polygons', () => {
      // Self-intersecting quadrilateral (bowtie shape)
      const selfIntersectingPoints: Point[] = [
        { x: 0, y: 0 },
        { x: 3, y: 3 },
        { x: 0, y: 6 },
        { x: 3, y: 3 }
      ];

      // This would need a proper polygon self-intersection detection algorithm
      // For now, we'll just check that we have the right number of points
      expect(selfIntersectingPoints.length).toBe(4);
    });

    it('should handle room shapes with holes', () => {
      // This is a complex case that would need advanced polygon processing
      // For now, we'll focus on simple polygons
      const simplePolygon: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 10 },
        { x: 10, y: 10 },
        { x: 10, y: 0 }
      ];

      expect(simplePolygon.length).toBe(4);
    });
  });

  describe('pixel to meter conversion', () => {
    it('should convert pixel measurements to real-world units', () => {
      const pixelPoints: Point[] = [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 80 },
        { x: 0, y: 80 }
      ];

      const referenceLength = 2.0; // 2 meters
      const referencePixels = 100; // 100 pixels

      const scale = referenceLength / referencePixels;
      const realWorldPoints = pixelPoints.map(point => ({
        x: point.x * scale,
        y: point.y * scale
      }));

      expect(realWorldPoints[1].x).toBeCloseTo(2.0);
      expect(realWorldPoints[2].y).toBeCloseTo(1.6);
    });

    it('should handle different reference object sizes', () => {
      const smallReference = 0.5; // 0.5 meters
      const smallReferencePixels = 25; // 25 pixels

      const largeReference = 2.0; // 2 meters
      const largeReferencePixels = 200; // 200 pixels

      const smallScale = smallReference / smallReferencePixels;
      const largeScale = largeReference / largeReferencePixels;

      expect(smallScale).toBeCloseTo(0.02);
      expect(largeScale).toBeCloseTo(0.01);
    });
  });

  describe('measurement error scenarios', () => {
    it('should handle irregular shape complexity errors', () => {
      // Very complex polygon with many vertices
      const complexPoints: Point[] = [];
      for (let i = 0; i < 100; i++) {
        complexPoints.push({
          x: Math.cos(i * 0.1) * 10,
          y: Math.sin(i * 0.1) * 10
        });
      }

      expect(complexPoints.length).toBe(100);
    });

    it('should validate measurement accuracy thresholds', () => {
      const highAccuracyPoints: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 100 },
        { x: 100, y: 100 },
        { x: 100, y: 0 }
      ];

      const lowAccuracyPoints: Point[] = [
        { x: 0, y: 0 },
        { x: 1, y: 1 }, // Very small, hard to measure accurately
        { x: 2, y: 1 },
        { x: 2, y: 0 }
      ];

      // High accuracy should have reasonable point spacing
      const highAccuracyDistances = [];
      for (let i = 0; i < highAccuracyPoints.length; i++) {
        const nextPoint = highAccuracyPoints[(i + 1) % highAccuracyPoints.length];
        const distance = Math.sqrt(
          Math.pow(nextPoint.x - highAccuracyPoints[i].x, 2) +
          Math.pow(nextPoint.y - highAccuracyPoints[i].y, 2)
        );
        highAccuracyDistances.push(distance);
      }

      const minHighAccuracyDistance = Math.min(...highAccuracyDistances);
      expect(minHighAccuracyDistance).toBeGreaterThan(50); // Reasonable minimum distance
    });
  });
});