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
    roomType: 'rectangular' | 'irregular' = 'rectangular'
  ): ProjectData => {
    if (roomType === 'rectangular') {
      return {
        id: 'test-project',
        name: 'Test Project',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        roomType: 'rectangular',
        dimensions: {
          width: 100,
          length: 100
        },
        unit: 'meters',
        images: [],
        tileConfig: {
          width: 20,
          length: 20,
          thickness: 1,
          pattern,
          groutWidth: 2,
          wallSpacing: 0
        }
      };
    } else {
      // Irregular room with a square shape for testing
      return {
        id: 'test-project',
        name: 'Test Project',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        roomType: 'irregular',
        dimensions: {
          points: [
            { x: 0, y: 0 },
            { x: 0, y: 100 },
            { x: 100, y: 100 },
            { x: 100, y: 0 }
          ],
          area: 10000,
          perimeter: 400
        },
        unit: 'meters',
        images: [],
        tileConfig: {
          width: 20,
          length: 20,
          thickness: 1,
          pattern,
          groutWidth: 2,
          wallSpacing: 0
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

    it('should calculate layout for irregular room', () => {
      const project = createMockProject('grid', 'irregular');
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
      expect(cornerStartResult.tiles[0]).not.toEqual(centerStartResult.tiles[0]);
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