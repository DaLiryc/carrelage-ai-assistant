import {
  calculateOptimalLayout,
  OptimizationOptions,
  LayoutResult
} from '../LayoutOptimizer';
import { ProjectData, TilePattern } from '../../storage/StorageUtils';

describe('LayoutOptimizer', () => {
  // Common mock data for tests
  const createMockProject = (
    pattern: TilePattern = 'grid',
    roomType: 'rectangular' | 'custom' = 'rectangular'
  ): ProjectData => {
    if (roomType === 'rectangular') {
      return {
        id: 'test-project',
        name: 'Test Project',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
        roomType: 'rectangular',
        dimensions: {
          width: 100,
          length: 100
        },
        unit: 'meters',
        images: [],
        tileConfig: {
          pattern: pattern as 'grid' | 'herringbone' | 'diagonal' | 'custom',
          tileWidth: 20,
          tileHeight: 20,
          groutWidth: 2,
          tileColor: 'white',
          groutColor: 'gray',
          unit: 'meters'
        },
        layoutResults: {
          totalTiles: 0,
          wholeTiles: 0,
          cutTiles: 0,
          wastagePercentage: 0
        }
      };
    } else {
      // Custom room with a square shape for testing
      return {
        id: 'test-project',
        name: 'Test Project',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
        roomType: 'custom',
        dimensions: {
          width: 100,
          length: 100
        },
        unit: 'meters',
        images: [],
        tileConfig: {
          pattern: pattern as 'grid' | 'herringbone' | 'diagonal' | 'custom',
          tileWidth: 20,
          tileHeight: 20,
          groutWidth: 2,
          tileColor: 'white',
          groutColor: 'gray',
          unit: 'meters'
        },
        layoutResults: {
          totalTiles: 0,
          wholeTiles: 0,
          cutTiles: 0,
          wastagePercentage: 0
        }
      };
    }
  };

  const defaultOptions: OptimizationOptions = {
    startPosition: 'center',
    prioritizeFullTiles: true,
    minimizeCuts: true,
    allowRotation: false,
    offsetPercentage: 50
  };

  describe('calculateOptimalLayout', () => {
    it('should calculate layout for rectangular room with grid pattern', () => {
      const project = createMockProject('grid');
      const result = calculateOptimalLayout(project, defaultOptions);
      
      expect(result).toBeDefined();
      expect(result.pattern).toBe('grid');
      expect(result.tiles.length).toBeGreaterThan(0);
      expect(result.totalTiles).toBeGreaterThan(0);
      expect(result.totalTiles).toBe(result.wholeTiles + result.cutTiles);
    });

    it('should calculate layout for rectangular room with brick pattern', () => {
      const project = createMockProject('brick');
      const result = calculateOptimalLayout(project, defaultOptions);
      
      expect(result).toBeDefined();
      expect(result.pattern).toBe('brick');
      expect(result.tiles.length).toBeGreaterThan(0);
    });

    it('should calculate layout for rectangular room with herringbone pattern', () => {
      const project = createMockProject('herringbone');
      const result = calculateOptimalLayout(project, defaultOptions);
      
      expect(result).toBeDefined();
      expect(result.pattern).toBe('herringbone');
      expect(result.tiles.length).toBeGreaterThan(0);
    });

    it('should calculate layout for rectangular room with diagonal pattern', () => {
      const project = createMockProject('diagonal');
      const result = calculateOptimalLayout(project, defaultOptions);
      
      expect(result).toBeDefined();
      expect(result.pattern).toBe('diagonal');
      expect(result.tiles.length).toBeGreaterThan(0);
    });

    it('should calculate layout for custom room', () => {
      const project = createMockProject('grid', 'custom');
      const result = calculateOptimalLayout(project, defaultOptions);
      
      expect(result).toBeDefined();
      expect(result.tiles.length).toBeGreaterThan(0);
    });

    it('should respect optimization options', () => {
      const project = createMockProject('grid');

      // Test with different start positions
      const cornerStartResult = calculateOptimalLayout(project, {
        ...defaultOptions,
        startPosition: 'corner'
      });

      const centerStartResult = calculateOptimalLayout(project, {
        ...defaultOptions,
        startPosition: 'center'
      });

      // Results should be different when using different starting positions
      // Check that the layouts have different tile positions or counts
      expect(cornerStartResult.tiles.length).toBe(centerStartResult.tiles.length);
      expect(cornerStartResult.totalTiles).toBe(centerStartResult.totalTiles);

      // The first tile positions should be different due to different offsets
      if (cornerStartResult.tiles[0] && centerStartResult.tiles[0]) {
        expect(cornerStartResult.tiles[0].x).not.toBe(centerStartResult.tiles[0].x);
        expect(cornerStartResult.tiles[0].y).not.toBe(centerStartResult.tiles[0].y);
      }
    });

    it('should correctly identify cut tiles', () => {
      const project = createMockProject('grid');
      const result = calculateOptimalLayout(project, defaultOptions);
      
      // Check that cut tiles are properly marked
      const cutTiles = result.tiles.filter(tile => tile.isCut);
      expect(cutTiles.length).toBe(result.cutTiles);
      
      // Each cut tile should have a cutPercentage defined
      cutTiles.forEach(tile => {
        expect(tile.cutPercentage).toBeDefined();
        if (tile.cutPercentage) {
          expect(tile.cutPercentage).toBeGreaterThan(0);
          expect(tile.cutPercentage).toBeLessThanOrEqual(100);
        }
      });
    });
  });
}); 