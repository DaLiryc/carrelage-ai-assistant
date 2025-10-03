import {
  calculateRectangularArea,
  calculateRectangularPerimeter,
  calculateIrregularArea,
  calculateIrregularPerimeter,
  calculateTilesNeeded,
  convertMeasurement,
  calculateOptimalLayout,
  Point
} from '../MeasurementUtils';

describe('MeasurementUtils', () => {
  describe('calculateRectangularArea', () => {
    it('should calculate the area of a rectangular room correctly', () => {
      expect(calculateRectangularArea(5, 10)).toBe(50);
      expect(calculateRectangularArea(3.5, 7.25)).toBeCloseTo(25.375);
      expect(calculateRectangularArea(0, 10)).toBe(0);
    });
  });

  describe('calculateRectangularPerimeter', () => {
    it('should calculate the perimeter of a rectangular room correctly', () => {
      expect(calculateRectangularPerimeter(5, 10)).toBe(30);
      expect(calculateRectangularPerimeter(3.5, 7.25)).toBeCloseTo(21.5);
      expect(calculateRectangularPerimeter(0, 10)).toBe(20);
    });
  });

  describe('calculateIrregularArea', () => {
    it('should calculate the area of an irregular polygon correctly', () => {
      // Square with vertices at (0,0), (0,5), (5,5), (5,0)
      const square: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 5 },
        { x: 5, y: 5 },
        { x: 5, y: 0 }
      ];
      expect(calculateIrregularArea(square)).toBeCloseTo(25);

      // Triangle with vertices at (0,0), (0,5), (5,0)
      const triangle: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 5 },
        { x: 5, y: 0 }
      ];
      expect(calculateIrregularArea(triangle)).toBeCloseTo(12.5);
    });

    it('should return 0 for invalid polygons', () => {
      expect(calculateIrregularArea([])).toBe(0);
      expect(calculateIrregularArea([{ x: 0, y: 0 }])).toBe(0);
      expect(calculateIrregularArea([{ x: 0, y: 0 }, { x: 1, y: 1 }])).toBe(0);
    });
  });

  describe('calculateIrregularPerimeter', () => {
    it('should calculate the perimeter of an irregular polygon correctly', () => {
      // Square with vertices at (0,0), (0,5), (5,5), (5,0)
      const square: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 5 },
        { x: 5, y: 5 },
        { x: 5, y: 0 }
      ];
      expect(calculateIrregularPerimeter(square)).toBeCloseTo(20);

      // Triangle with vertices at (0,0), (0,5), (5,0)
      const triangle: Point[] = [
        { x: 0, y: 0 },
        { x: 0, y: 5 },
        { x: 5, y: 0 }
      ];
      const expected = 5 + 5 + Math.sqrt(5*5 + 5*5);
      expect(calculateIrregularPerimeter(triangle)).toBeCloseTo(expected);
    });

    it('should return 0 for invalid polygons', () => {
      expect(calculateIrregularPerimeter([])).toBe(0);
      expect(calculateIrregularPerimeter([{ x: 0, y: 0 }])).toBe(0);
    });
  });

  describe('calculateTilesNeeded', () => {
    it('should calculate the correct number of tiles needed', () => {
      // Room area: 100, Tile size: 10x10, Default wastage: 10%
      expect(calculateTilesNeeded(100, 10, 10)).toBe(11);
      
      // Room area: 100, Tile size: 5x5, Default wastage: 10%
      expect(calculateTilesNeeded(100, 5, 5)).toBe(44);
      
      // Room area: 100, Tile size: 10x10, Custom wastage: 20%
      expect(calculateTilesNeeded(100, 10, 10, 20)).toBe(12);
    });
  });

  describe('convertMeasurement', () => {
    it('should convert between feet and meters correctly', () => {
      expect(convertMeasurement(10, 'feet', 'meters')).toBeCloseTo(3.048);
      expect(convertMeasurement(3, 'meters', 'feet')).toBeCloseTo(9.84252);
    });

    it('should convert between inches and centimeters correctly', () => {
      expect(convertMeasurement(10, 'inches', 'centimeters')).toBeCloseTo(25.4);
      expect(convertMeasurement(30, 'centimeters', 'inches')).toBeCloseTo(11.811);
    });

    it('should handle same unit conversions correctly', () => {
      expect(convertMeasurement(10, 'feet', 'feet')).toBe(10);
      expect(convertMeasurement(10, 'meters', 'meters')).toBe(10);
    });
  });

  describe('calculateOptimalLayout', () => {
    it('should calculate the optimal tile layout correctly', () => {
      // Room: 100x100, Tile: 20x20, Grout: 2
      const layout1 = calculateOptimalLayout(100, 100, 20, 20, 2);
      expect(layout1.tilesAcrossWidth).toBe(5);
      expect(layout1.tilesAcrossLength).toBe(5);
      expect(layout1.totalTiles).toBe(25);
      
      // Room: 95x105, Tile: 30x30, Grout: 5
      const layout2 = calculateOptimalLayout(95, 105, 30, 30, 5);
      expect(layout2.tilesAcrossWidth).toBe(3);
      expect(layout2.tilesAcrossLength).toBe(3);
      expect(layout2.totalTiles).toBe(9);
    });

    it('should calculate cut sizes correctly', () => {
      // Room: 100x100, Tile: 30x30, Grout: 2
      // Each tile effective size: 32x32
      // tilesAcrossWidth = Math.ceil((100 - 2) / 32) = Math.ceil(98 / 32) = Math.ceil(3.0625) = 4
      // widthCovered = (4 - 1) * 32 + 30 + 2 = 3 * 32 + 30 + 2 = 96 + 30 + 2 = 128
      // Cut size: 128 - 100 = 28
      const layout = calculateOptimalLayout(100, 100, 30, 30, 2);
      expect(layout.widthCutSize).toBeCloseTo(28);
      expect(layout.lengthCutSize).toBeCloseTo(28);
    });
  });
}); 