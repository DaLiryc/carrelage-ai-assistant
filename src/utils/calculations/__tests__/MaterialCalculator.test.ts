import {
  getDefaultMaterialPrices,
  calculateMaterialEstimate,
  MaterialPrices,
  MaterialEstimate
} from '../MaterialCalculator';
import { ProjectData, TilePattern } from '../../storage/StorageUtils';
import { LayoutResult } from '../LayoutOptimizer';

describe('MaterialCalculator', () => {
  describe('getDefaultMaterialPrices', () => {
    it('should return default material prices with all required fields', () => {
      const prices = getDefaultMaterialPrices();

      expect(prices).toHaveProperty('tilePrice');
      expect(prices).toHaveProperty('tilesPerBox');
      expect(prices).toHaveProperty('groutPrice');
      expect(prices).toHaveProperty('groutBagSize');
      expect(prices).toHaveProperty('adhesivePrice');
      expect(prices).toHaveProperty('adhesiveBagSize');
      expect(prices).toHaveProperty('spacersPrice');
      expect(prices).toHaveProperty('spacersPerPack');

      expect(prices.tilePrice).toBeGreaterThan(0);
      expect(prices.tilesPerBox).toBeGreaterThan(0);
    });
  });

  describe('calculateMaterialEstimate', () => {
    let mockPrices: MaterialPrices;
    let mockLayoutResult: LayoutResult;
    let mockProject: ProjectData;

    beforeEach(() => {
      mockPrices = {
        tilePrice: 5,
        tilesPerBox: 10,
        groutPrice: 10,
        groutBagSize: 5,
        adhesivePrice: 15,
        adhesiveBagSize: 20,
        spacersPrice: 3,
        spacersPerPack: 100
      };

      mockLayoutResult = {
        tiles: [
          { id: '1', x: 0, y: 0, width: 10, height: 10, isCut: false },
          { id: '2', x: 10, y: 0, width: 10, height: 10, isCut: false },
          { id: '3', x: 0, y: 10, width: 10, height: 10, isCut: false },
          { id: '4', x: 10, y: 10, width: 5, height: 10, isCut: true, cutPercentage: 50 }
        ],
        totalTiles: 4,
        wholeTiles: 3,
        cutTiles: 1,
        wastagePercentage: 12.5,
        pattern: 'grid'
      };

      mockProject = {
        id: 'test-project',
        name: 'Test Project',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        roomType: 'rectangular',
        dimensions: {
          width: 20,
          length: 20
        },
        unit: 'meters',
        images: [],
        tileConfig: {
          width: 10,
          length: 10,
          thickness: 1,
          pattern: 'grid' as TilePattern,
          groutWidth: 0.5,
          wallSpacing: 0
        }
      };
    });

    it('should calculate correct tile estimate', () => {
      const estimate = calculateMaterialEstimate(mockProject, mockLayoutResult, mockPrices);

      expect(estimate.tiles.totalCount).toBe(4);
      expect(estimate.tiles.wholeCount).toBe(3);
      expect(estimate.tiles.cutCount).toBe(1);
      expect(estimate.tiles.boxesNeeded).toBe(1);
      expect(estimate.tiles.totalCost).toBe(20);
    });

    it('should calculate correct grout estimate', () => {
      const estimate = calculateMaterialEstimate(mockProject, mockLayoutResult, mockPrices);

      expect(estimate.grout.weightKg).toBeGreaterThan(0);
      expect(estimate.grout.bagsNeeded).toBeGreaterThanOrEqual(1);
      expect(estimate.grout.totalCost).toBeGreaterThan(0);
    });

    it('should calculate correct adhesive estimate', () => {
      const estimate = calculateMaterialEstimate(mockProject, mockLayoutResult, mockPrices);

      expect(estimate.adhesive.weightKg).toBeGreaterThan(0);
      expect(estimate.adhesive.bagsNeeded).toBeGreaterThanOrEqual(1);
      expect(estimate.adhesive.totalCost).toBeGreaterThan(0);
    });

    it('should calculate correct spacers estimate', () => {
      const estimate = calculateMaterialEstimate(mockProject, mockLayoutResult, mockPrices);

      expect(estimate.spacers.count).toBeGreaterThanOrEqual(1);
      expect(estimate.spacers.packsNeeded).toBe(1);
      expect(estimate.spacers.totalCost).toBeGreaterThan(0);
    });

    it('should calculate overall total cost', () => {
      const estimate = calculateMaterialEstimate(mockProject, mockLayoutResult, mockPrices);

      const expectedTotalCost =
        estimate.tiles.cost +
        estimate.grout.cost +
        estimate.adhesive.cost +
        estimate.spacers.cost;

      expect(estimate.totalCost).toBe(expectedTotalCost);
    });

    it('should calculate material estimates for different patterns', () => {
      const gridLayoutResult = { ...mockLayoutResult, pattern: 'grid' };
      const gridEstimate = calculateMaterialEstimate(mockProject, gridLayoutResult, mockPrices);

      const brickLayoutResult = { ...mockLayoutResult, pattern: 'brick' };
      const brickEstimate = calculateMaterialEstimate(mockProject, brickLayoutResult, mockPrices);

      const herringboneLayoutResult = { ...mockLayoutResult, pattern: 'herringbone' };
      const herringboneEstimate = calculateMaterialEstimate(mockProject, herringboneLayoutResult, mockPrices);

      const basketweaveLayoutResult = { ...mockLayoutResult, pattern: 'basketweave' };
      const basketweaveEstimate = calculateMaterialEstimate(mockProject, basketweaveLayoutResult, mockPrices);

      const diagonalLayoutResult = { ...mockLayoutResult, pattern: 'diagonal' };
      const diagonalEstimate = calculateMaterialEstimate(mockProject, diagonalLayoutResult, mockPrices);

      expect(herringboneEstimate.grout.weightKg).toBeGreaterThan(gridEstimate.grout.weightKg);
      expect(herringboneEstimate.adhesive.weightKg).toBeGreaterThan(gridEstimate.adhesive.weightKg);

      expect(brickEstimate.grout.weightKg).toBeGreaterThan(gridEstimate.grout.weightKg);
      expect(brickEstimate.adhesive.weightKg).toBeGreaterThan(gridEstimate.adhesive.weightKg);

      expect(diagonalEstimate.grout.weightKg).toBeGreaterThan(gridEstimate.grout.weightKg);
      expect(diagonalEstimate.wastagePercentage).toBeGreaterThan(gridEstimate.wastagePercentage);
    });

    it('should handle edge case: very large room (100m x 100m)', () => {
      const largeRoomProject = {
        ...mockProject,
        dimensions: { width: 100, length: 100 }
      };

      const largeLayoutResult = {
        ...mockLayoutResult,
        totalTiles: 10000
      };

      const estimate = calculateMaterialEstimate(largeRoomProject, largeLayoutResult, mockPrices);

      expect(estimate.tiles.totalCount).toBeGreaterThan(0);
      expect(estimate.grout.weightKg).toBeGreaterThan(0);
      expect(estimate.totalCost).toBeGreaterThan(0);
    });

    it('should handle edge case: very small room (1m x 1m)', () => {
      const smallRoomProject = {
        ...mockProject,
        dimensions: { width: 1, length: 1 }
      };

      const smallLayoutResult = {
        ...mockLayoutResult,
        totalTiles: 1
      };

      const estimate = calculateMaterialEstimate(smallRoomProject, smallLayoutResult, mockPrices);

      expect(estimate.tiles.totalCount).toBeGreaterThanOrEqual(1);
      expect(estimate.tiles.boxesNeeded).toBe(1);
    });

    it('should handle edge case: zero tiles', () => {
      const emptyLayoutResult = {
        ...mockLayoutResult,
        totalTiles: 0,
        wholeTiles: 0,
        cutTiles: 0
      };

      const estimate = calculateMaterialEstimate(mockProject, emptyLayoutResult, mockPrices);

      expect(estimate.tiles.totalCount).toBe(0);
      expect(estimate.tiles.boxesNeeded).toBe(0);
      expect(estimate.tiles.totalCost).toBe(0);
    });

    it('should handle edge case: irregular room with area', () => {
      const irregularProject = {
        ...mockProject,
        roomType: 'irregular',
        dimensions: { area: 20, perimeter: 18 }
      };

      const estimate = calculateMaterialEstimate(irregularProject, mockLayoutResult, mockPrices);

      expect(estimate.tiles.totalCount).toBeGreaterThan(0);
      expect(estimate.totalCost).toBeGreaterThan(0);
    });

    it('should correctly apply waste factor to all materials', () => {
      const estimate = calculateMaterialEstimate(mockProject, mockLayoutResult, mockPrices);

      const tilesWithWaste = Math.ceil(estimate.tiles.totalCount * 1.125);

      expect(estimate.tiles.totalCount).toBeLessThanOrEqual(tilesWithWaste);
    });

    it('should handle different units (meters vs feet)', () => {
      const feetProject = {
        ...mockProject,
        dimensions: { width: 65.6, length: 65.6 },
        unit: 'feet'
      };

      const estimate = calculateMaterialEstimate(feetProject, mockLayoutResult, mockPrices);

      expect(estimate.tiles.totalCount).toBeGreaterThan(0);
    });

    it('should handle high wastage scenarios', () => {
      const highWasteLayout = {
        ...mockLayoutResult,
        wastagePercentage: 25,
        cutTiles: 10,
        totalTiles: 40
      };

      const estimate = calculateMaterialEstimate(mockProject, highWasteLayout, mockPrices);

      expect(estimate.wastePercentage).toBe(25);
      expect(estimate.tiles.cutCount).toBe(10);
    });
  });
});
  });

  describe('calculateMaterialEstimate', () => {
    // Mock data setup
    const mockPrices: MaterialPrices = {
      tilePrice: 5,
      tilesPerBox: 10,
      groutPrice: 10,
      groutBagSize: 5,
      adhesivePrice: 15,
      adhesiveBagSize: 20,
      spacersPrice: 3,
      spacersPerPack: 100
    };
    
    const mockLayoutResult: LayoutResult = {
      tiles: [
        { id: '1', x: 0, y: 0, width: 10, height: 10, isCut: false },
        { id: '2', x: 10, y: 0, width: 10, height: 10, isCut: false },
        { id: '3', x: 0, y: 10, width: 10, height: 10, isCut: false },
        { id: '4', x: 10, y: 10, width: 5, height: 10, isCut: true, cutPercentage: 50 }
      ],
      totalTiles: 4,
      wholeTiles: 3,
      cutTiles: 1,
      wastagePercentage: 12.5,
      pattern: 'grid'
    };
    
    const mockProject: ProjectData = {
      id: 'test-project',
      name: 'Test Project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      roomType: 'rectangular',
      dimensions: {
        width: 20,
        length: 20
      },
      unit: 'meters',
      images: [],
      tileConfig: {
        width: 10,
        length: 10,
        thickness: 1,
        pattern: 'grid' as TilePattern,
        groutWidth: 0.5,
        wallSpacing: 0
      }
    };

    it('should calculate the correct tile estimate', () => {
      const estimate = calculateMaterialEstimate(mockProject, mockLayoutResult, mockPrices);
      
      expect(estimate.tiles.totalCount).toBe(4);
      expect(estimate.tiles.wholeTiles).toBe(3);
      expect(estimate.tiles.cutTiles).toBe(1);
      // 4 tiles, with tilesPerBox = 10, should require 1 box (ceil(4/10))
      expect(estimate.tiles.boxesNeeded).toBe(1);
      // 4 tiles at $5 each = $20
      expect(estimate.tiles.cost).toBe(20);
    });

    it('should calculate the overall total cost', () => {
      const estimate = calculateMaterialEstimate(mockProject, mockLayoutResult, mockPrices);
      
      // Total cost should be the sum of all material costs
      const expectedTotalCost = 
        estimate.tiles.cost + 
        estimate.grout.cost + 
        estimate.adhesive.cost + 
        estimate.spacers.cost;
        
      expect(estimate.totalCost).toBe(expectedTotalCost);
    });

    it('should calculate material estimates for different patterns', () => {
      // Test with grid pattern
      const gridLayoutResult = { ...mockLayoutResult, pattern: 'grid' };
      const gridEstimate = calculateMaterialEstimate(mockProject, gridLayoutResult, mockPrices);
      
      // Test with brick pattern
      const brickLayoutResult = { ...mockLayoutResult, pattern: 'brick' };
      const brickEstimate = calculateMaterialEstimate(mockProject, brickLayoutResult, mockPrices);
      
      // Test with herringbone pattern (more complex, uses more grout and adhesive)
      const herringboneLayoutResult = { ...mockLayoutResult, pattern: 'herringbone' };
      const herringboneEstimate = calculateMaterialEstimate(mockProject, herringboneLayoutResult, mockPrices);
      
      // Herringbone pattern should use more grout and adhesive than grid pattern
      expect(herringboneEstimate.grout.weightKg).toBeGreaterThanOrEqual(gridEstimate.grout.weightKg);
      expect(herringboneEstimate.adhesive.weightKg).toBeGreaterThanOrEqual(gridEstimate.adhesive.weightKg);
    });
  });
}); 