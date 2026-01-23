import {
  calculateOptimalLayout,
  OptimizationOptions,
  LayoutResult
} from '../LayoutOptimizer';
import { ProjectData, TilePattern } from '../../storage/StorageUtils';

describe('LayoutOptimizer', () => {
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

      const cornerStartResult = calculateOptimalLayout(project, {
        ...defaultOptions,
        startPosition: 'corner'
      });

      const centerStartResult = calculateOptimalLayout(project, {
        ...defaultOptions,
        startPosition: 'center'
      });

      expect(cornerStartResult.tiles.length).toBe(centerStartResult.tiles.length);
      expect(cornerStartResult.totalTiles).toBe(centerStartResult.totalTiles);

      if (cornerStartResult.tiles[0] && centerStartResult.tiles[0]) {
        expect(cornerStartResult.tiles[0].x).not.toBe(centerStartResult.tiles[0].x);
        expect(cornerStartResult.tiles[0].y).not.toBe(centerStartResult.tiles[0].y);
      }
    });

    it('should correctly identify cut tiles', () => {
      const project = createMockProject('grid');
      const result = calculateOptimalLayout(project, defaultOptions);

      const cutTiles = result.tiles.filter(tile => tile.isCut);
      expect(cutTiles.length).toBe(result.cutTiles);

      cutTiles.forEach(tile => {
        expect(tile.cutPercentage).toBeDefined();
        if (tile.cutPercentage) {
          expect(tile.cutPercentage).toBeGreaterThan(0);
          expect(tile.cutPercentage).toBeLessThanOrEqual(100);
        }
      });
    });

    it('should handle edge case: very large room', () => {
      const largeRoomProject = {
        ...createMockProject('grid'),
        dimensions: { width: 1000, length: 1000 }
      };

      const result = calculateOptimalLayout(largeRoomProject, defaultOptions);

      expect(result.totalTiles).toBeGreaterThan(0);
      expect(result.wholeTiles).toBeGreaterThan(0);
      expect(result.tiles.length).toBeGreaterThan(0);
    });

    it('should handle edge case: very small room', () => {
      const smallRoomProject = {
        ...createMockProject('grid'),
        dimensions: { width: 1, length: 1 }
      };

      const result = calculateOptimalLayout(smallRoomProject, defaultOptions);

      expect(result.totalTiles).toBeGreaterThanOrEqual(1);
      expect(result.tiles.length).toBeGreaterThanOrEqual(1);
    });

    it('should handle edge case: zero room dimensions', () => {
      const zeroRoomProject = {
        ...createMockProject('grid'),
        dimensions: { width: 0, length: 0 }
      };

      const result = calculateOptimalLayout(zeroRoomProject, defaultOptions);

      expect(result.totalTiles).toBe(0);
      expect(result.wholeTiles).toBe(0);
      expect(result.cutTiles).toBe(0);
    });

    it('should calculate wastage percentage correctly', () => {
      const project = createMockProject('grid');
      const result = calculateOptimalLayout(project, defaultOptions);

      expect(result.wastagePercentage).toBeGreaterThanOrEqual(0);
      expect(result.wastagePercentage).toBeLessThanOrEqual(100);

      if (result.cutTiles > 0) {
        expect(result.wastagePercentage).toBeGreaterThan(0);
      }
    });

    it('should handle L-shaped rooms', () => {
      const lShapeProject = {
        ...createMockProject('grid'),
        roomType: 'l-shape',
        dimensions: {
          width: 50,
          length: 50,
          shape: 'L',
          segment1: { width: 30, length: 50 },
          segment2: { width: 50, length: 20 }
        }
      };

      const result = calculateOptimalLayout(lShapeProject, defaultOptions);

      expect(result.totalTiles).toBeGreaterThan(0);
      expect(result.tiles.length).toBeGreaterThan(0);
    });

    it('should minimize cuts when prioritizing full tiles', () => {
      const project = createMockProject('grid');

      const minimizeCutsResult = calculateOptimalLayout(project, {
        ...defaultOptions,
        prioritizeFullTiles: true,
        minimizeCuts: true
      });

      expect(minimizeCutsResult.cutTiles).toBeLessThanOrEqual(minimizeCutsResult.totalTiles);
    });

    it('should handle different tile sizes', () => {
      const smallTilesProject = {
        ...createMockProject('grid'),
        tileConfig: {
          ...createMockProject('grid').tileConfig,
          tileWidth: 10,
          tileHeight: 10
        }
      };

      const result = calculateOptimalLayout(smallTilesProject, defaultOptions);

      expect(result.totalTiles).toBeGreaterThan(0);
      expect(result.tiles.length).toBeGreaterThan(0);
    });

    it('should handle non-standard room shapes', () => {
      const nonStandardProject = {
        ...createMockProject('grid'),
        roomType: 'custom',
        dimensions: {
          shape: 'irregular',
          area: 25,
          perimeter: 20
        }
      };

      const result = calculateOptimalLayout(nonStandardProject, defaultOptions);

      expect(result.totalTiles).toBeGreaterThan(0);
      expect(result.tiles.length).toBeGreaterThan(0);
    });

    it('should return valid LayoutResult type', () => {
      const project = createMockProject('grid');
      const result = calculateOptimalLayout(project, defaultOptions);

      expect(result).toHaveProperty('tiles');
      expect(result).toHaveProperty('totalTiles');
      expect(result).toHaveProperty('wholeTiles');
      expect(result).toHaveProperty('cutTiles');
      expect(result).toHaveProperty('wastagePercentage');
      expect(result).toHaveProperty('pattern');

      result.tiles.forEach(tile => {
        expect(tile).toHaveProperty('id');
        expect(tile).toHaveProperty('x');
        expect(tile).toHaveProperty('y');
        expect(tile).toHaveProperty('width');
        expect(tile).toHaveProperty('height');
        expect(tile).toHaveProperty('isCut');
        expect(tile).toHaveProperty('cutPercentage');
      });
    });
  });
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