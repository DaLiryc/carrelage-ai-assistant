/**
 * Benchmark script and tests for LayoutOptimizer
 * 
 * This script measures the performance of various layout algorithms
 * Run with: npx ts-node src/utils/calculations/__tests__/LayoutOptimizer.benchmark.ts
 */

import { 
  calculateOptimalLayout,
  OptimizationOptions
} from '../LayoutOptimizer';
import { ProjectData, TilePattern } from '../../storage/StorageUtils';

// Helper function to create a mock project with the specified pattern and room type
const createMockProject = (
  pattern: TilePattern = 'grid',
  roomType: 'rectangular' | 'irregular' = 'rectangular',
  roomSize: number = 100,
  tileSize: number = 20
): ProjectData => {
  if (roomType === 'rectangular') {
    return {
      id: 'test-project',
      name: 'Test Project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      roomType: 'rectangular',
      dimensions: {
        width: roomSize,
        length: roomSize
      },
      unit: 'meters',
      images: [],
      tileConfig: {
        width: tileSize,
        length: tileSize,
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
          { x: 0, y: roomSize },
          { x: roomSize, y: roomSize },
          { x: roomSize, y: 0 }
        ],
        area: roomSize * roomSize,
        perimeter: roomSize * 4
      },
      unit: 'meters',
      images: [],
      tileConfig: {
        width: tileSize,
        length: tileSize,
        thickness: 1,
        pattern,
        groutWidth: 2,
        wallSpacing: 0
      }
    };
  }
};

// Default optimization options
const defaultOptions: OptimizationOptions = {
  startPosition: 'center',
  prioritizeFullTiles: true,
  minimizeCuts: true,
  allowRotation: false,
  offsetPercentage: 50
};

// Helper function to measure execution time
const measureExecutionTime = (fn: () => void): number => {
  const start = performance.now();
  fn();
  const end = performance.now();
  return end - start;
};

// Test functions for Jest
// To satisfy Jest's requirement for at least one test per file
describe('LayoutOptimizer benchmarks', () => {
  it('placeholder test to satisfy Jest', () => {
    expect(true).toBe(true);
  });
  
  // Uncomment the following test to run actual benchmarks in Jest
  // This is disabled by default because it takes a long time to run
  /* 
  it('runs a simple benchmark', () => {
    const project = createMockProject('grid', 'rectangular', 100, 20);
    const result = calculateOptimalLayout(project, defaultOptions);
    expect(result).toBeDefined();
    expect(result.tiles.length).toBeGreaterThan(0);
  });
  */
});

// Only run the full benchmark when executed directly with ts-node
// This prevents the benchmarks from running during Jest tests
if (require.main === module) {
  runBenchmarks();
}

function runBenchmarks() {
  // Patterns to benchmark
  const patterns: TilePattern[] = ['grid', 'brick', 'herringbone', 'diagonal'];
  // Room types to benchmark
  const roomTypes: ('rectangular' | 'irregular')[] = ['rectangular', 'irregular'];
  // Room sizes to benchmark
  const roomSizes = [50, 100, 200, 300];
  // Tile sizes to benchmark
  const tileSizes = [10, 20, 30];

  // Run the benchmark
  console.log('Running LayoutOptimizer benchmark...');
  console.log('=======================================================');
  console.log('Pattern | Room Type | Room Size | Tile Size | Time (ms)');
  console.log('-------------------------------------------------------');

  // Test each combination
  for (const pattern of patterns) {
    for (const roomType of roomTypes) {
      for (const roomSize of roomSizes) {
        for (const tileSize of tileSizes) {
          const project = createMockProject(pattern, roomType, roomSize, tileSize);
          
          const time = measureExecutionTime(() => {
            calculateOptimalLayout(project, defaultOptions);
          });
          
          console.log(
            `${pattern.padEnd(9)} | ${roomType.padEnd(10)} | ${roomSize.toString().padEnd(9)} | ${tileSize.toString().padEnd(9)} | ${time.toFixed(2)}`
          );
        }
      }
    }
  }

  // More focused benchmarks for optimization options
  console.log('\nComparing optimization options:');
  console.log('=======================================================');
  console.log('Option | Value | Pattern | Room Size | Time (ms)');
  console.log('-------------------------------------------------------');

  // Test different start positions
  const startPositions: ('center' | 'corner')[] = ['center', 'corner'];
  for (const startPosition of startPositions) {
    const project = createMockProject('herringbone', 'rectangular', 200, 20);
    const options = { ...defaultOptions, startPosition };
    
    const time = measureExecutionTime(() => {
      calculateOptimalLayout(project, options);
    });
    
    console.log(
      `Start Position | ${startPosition.padEnd(6)} | herringbone | 200 | ${time.toFixed(2)}`
    );
  }

  // Test with and without rotation allowed
  const rotationOptions = [false, true];
  for (const allowRotation of rotationOptions) {
    const project = createMockProject('diagonal', 'rectangular', 200, 20);
    const options = { ...defaultOptions, allowRotation };
    
    const time = measureExecutionTime(() => {
      calculateOptimalLayout(project, options);
    });
    
    console.log(
      `Allow Rotation | ${allowRotation.toString().padEnd(6)} | diagonal | 200 | ${time.toFixed(2)}`
    );
  }

  console.log('=======================================================');
  console.log('Benchmark complete.');
} 