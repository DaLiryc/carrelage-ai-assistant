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
      
      // Verify values are positive numbers
      expect(prices.tilePrice).toBeGreaterThan(0);
      expect(prices.tilesPerBox).toBeGreaterThan(0);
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