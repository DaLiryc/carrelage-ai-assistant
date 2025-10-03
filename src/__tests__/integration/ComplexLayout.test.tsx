/**
 * ComplexLayout.test.tsx
 * Integration tests for complex layout scenarios and edge cases
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { generateCuttingGuide, CutInstruction } from '../../utils/cuttingGuide/CuttingGuideGenerator';
import { calculateMultiRoomTiles, validateMultiRoomProject } from '../../utils/multiRoom/MultiRoomLayoutManager';
import { validateProjectForLayout, LayoutErrorHandler } from '../../utils/errorHandling/LayoutErrorHandler';
import { detectDevicePerformance, getOptimizedConfig } from '../../utils/performance/MobileOptimizer';

// Mock data for complex scenarios
const createComplexProjectData = () => ({
  id: 'complex-project-1',
  name: 'Complex Multi-Room Project',
  projectType: 'multi-room' as const,
  roomType: 'mixed',
  dimensions: { width: 500, length: 800 },
  tileConfig: {
    pattern: 'herringbone' as const,
    tileColor: '#f0f0f0',
    groutColor: '#666666',
    tileWidth: '60',
    tileHeight: '30',
    groutWidth: '3',
    unit: 'cm' as const
  },
  area: 40,
  multiRoomData: {
    mainRoom: {
      id: 'living-room',
      name: 'Living Room',
      roomType: 'living-room',
      dimensions: { width: 500, length: 800 },
      area: 40,
      tileConfig: {
        pattern: 'herringbone' as const,
        tileColor: '#f0f0f0',
        groutColor: '#666666',
        tileWidth: '60',
        tileHeight: '30',
        groutWidth: '3',
        unit: 'cm' as const
      }
    },
    additionalRooms: [
      {
        id: 'kitchen',
        name: 'Kitchen',
        roomType: 'kitchen',
        dimensions: { width: 300, length: 400 },
        area: 12,
        tileConfig: {
          pattern: 'grid' as const,
          tileColor: '#ffffff',
          groutColor: '#333333',
          tileWidth: '45',
          tileHeight: '45',
          groutWidth: '2',
          unit: 'cm' as const
        }
      },
      {
        id: 'bathroom',
        name: 'Bathroom',
        roomType: 'bathroom',
        dimensions: { width: 200, length: 300 },
        area: 6,
        tileConfig: {
          pattern: 'diagonal' as const,
          tileColor: '#e8f4f8',
          groutColor: '#4682b4',
          tileWidth: '30',
          tileHeight: '30',
          groutWidth: '2',
          unit: 'cm' as const
        }
      }
    ],
    totalArea: 58,
    sharedWalls: [
      {
        roomAId: 'living-room',
        roomBId: 'kitchen',
        sharedLength: 300
      }
    ]
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  userId: 'test-user'
});

describe('Complex Layout Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset error handler state
    LayoutErrorHandler.getInstance().clearErrorLog();
  });

  describe('Multi-Room Layout Calculations', () => {
    test('should handle complex multi-room projects with different tile patterns', async () => {
      const projectData = createComplexProjectData();

      // Validate project structure
      const validation = validateMultiRoomProject(projectData);
      expect(validation.isValid).toBe(true);

      // Calculate multi-room tiles
      const calculation = calculateMultiRoomTiles(projectData);

      expect(calculation.totalArea).toBe(58);
      expect(calculation.totalTiles).toBeGreaterThan(0);
      expect(calculation.roomBreakdown).toHaveLength(3);
      expect(calculation.roomBreakdown[0].roomName).toBe('Living Room');
      expect(calculation.roomBreakdown[1].roomName).toBe('Kitchen');
      expect(calculation.roomBreakdown[2].roomName).toBe('Bathroom');
    });

    test('should handle shared wall calculations correctly', () => {
      const projectData = createComplexProjectData();
      const calculation = calculateMultiRoomTiles(projectData);

      // Should account for shared walls in calculations
      expect(calculation.sharedWallSavings).toBeDefined();
      expect(calculation.sharedWallSavings?.totalSavedTiles).toBeGreaterThan(0);
    });

    test('should validate multi-room project structure', () => {
      const projectData = createComplexProjectData();

      // Test valid project
      const validation = validateMultiRoomProject(projectData);
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);

      // Test invalid project (missing main room)
      const invalidProject = { ...projectData };
      if (invalidProject.multiRoomData) {
        invalidProject.multiRoomData.mainRoom = null as any;
      }

      const invalidValidation = validateMultiRoomProject(invalidProject);
      expect(invalidValidation.isValid).toBe(false);
      expect(invalidValidation.errors).toContain('Main room is required for multi-room projects');
    });
  });

  describe('Cutting Guide Generation Edge Cases', () => {
    test('should handle very small rooms', () => {
      const smallRoomProject = {
        ...createComplexProjectData(),
        dimensions: { width: 50, length: 50 },
        tileConfig: {
          ...createComplexProjectData().tileConfig,
          tileWidth: '60',
          tileHeight: '60'
        }
      };

      expect(() => generateCuttingGuide(smallRoomProject)).not.toThrow();
      const cuttingGuide = generateCuttingGuide(smallRoomProject);
      expect(cuttingGuide.totalTiles).toBeGreaterThan(0);
    });

    test('should handle very large rooms', () => {
      const largeRoomProject = {
        ...createComplexProjectData(),
        dimensions: { width: 2000, length: 1500 },
        tileConfig: {
          ...createComplexProjectData().tileConfig,
          tileWidth: '30',
          tileHeight: '30'
        }
      };

      expect(() => generateCuttingGuide(largeRoomProject)).not.toThrow();
      const cuttingGuide = generateCuttingGuide(largeRoomProject);
      expect(cuttingGuide.totalTiles).toBeGreaterThan(1000); // Should be many tiles
    });

    test('should handle edge case tile dimensions', () => {
      const edgeCaseProject = {
        ...createComplexProjectData(),
        tileConfig: {
          ...createComplexProjectData().tileConfig,
          tileWidth: '1', // Very small tile
          tileHeight: '1',
          groutWidth: '0' // No grout
        }
      };

      expect(() => generateCuttingGuide(edgeCaseProject)).not.toThrow();
      const cuttingGuide = generateCuttingGuide(edgeCaseProject);
      expect(cuttingGuide.instructions.length).toBeGreaterThan(0);
    });

    test('should handle complex cutting patterns', () => {
      const complexPatternProject = {
        ...createComplexProjectData(),
        tileConfig: {
          ...createComplexProjectData().tileConfig,
          pattern: 'diagonal' as const
        }
      };

      const cuttingGuide = generateCuttingGuide(complexPatternProject);

      // Should generate diagonal cut instructions
      const diagonalCuts = cuttingGuide.instructions.filter(
        instruction => instruction.cutType === 'diagonal'
      );
      expect(diagonalCuts.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling Edge Cases', () => {
    test('should handle invalid project data gracefully', () => {
      const invalidProjectData = {
        id: '',
        name: '',
        projectType: 'single-room' as const,
        dimensions: { width: NaN, length: NaN },
        tileConfig: {
          pattern: 'grid' as const,
          tileColor: '#f0f0f0',
          groutColor: '#666666',
          tileWidth: 'invalid',
          tileHeight: 'invalid',
          groutWidth: 'invalid'
        }
      } as any;

      const validation = validateProjectForLayout(invalidProjectData);
      expect(validation.isValid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });

    test('should handle memory-intensive layouts', () => {
      const memoryIntensiveProject = {
        ...createComplexProjectData(),
        dimensions: { width: 5000, length: 5000 },
        tileConfig: {
          ...createComplexProjectData().tileConfig,
          tileWidth: '5',
          tileHeight: '5'
        }
      };

      // Should not crash even with very large layouts
      expect(() => generateCuttingGuide(memoryIntensiveProject)).not.toThrow();
    });

    test('should provide helpful error messages', () => {
      const errorHandler = LayoutErrorHandler.getInstance();

      // Test different error scenarios
      const testError = new Error('Invalid dimensions: width must be greater than 0');
      const layoutError = errorHandler.handleError(testError, 'test_context');

      expect(layoutError.type).toBe('INVALID_DIMENSIONS');
      expect(layoutError.recoverable).toBe(true);
      expect(layoutError.suggestedAction).toContain('check that all room dimensions');
    });
  });

  describe('Performance Edge Cases', () => {
    test('should optimize for low-end devices', () => {
      const devicePerformance = detectDevicePerformance();
      const config = getOptimizedConfig();

      expect(config.maxRenderTiles).toBeGreaterThan(0);
      expect(config.enableVirtualization).toBeDefined();
      expect(config.reduceQualityOnLowEnd).toBeDefined();
    });

    test('should handle performance monitoring', () => {
      const performanceMonitor = new (require('../../utils/performance/MobileOptimizer').PerformanceMonitor)();

      performanceMonitor.startMonitoring();

      // Simulate some frames
      for (let i = 0; i < 10; i++) {
        performanceMonitor.recordFrame();
      }

      const fps = performanceMonitor.getFPS();
      const avgFrameTime = performanceMonitor.getAverageFrameTime();

      expect(fps).toBeGreaterThan(0);
      expect(avgFrameTime).toBeGreaterThan(0);
    });
  });

  describe('Export Edge Cases', () => {
    test('should handle export with special characters in project name', async () => {
      const specialCharProject = {
        ...createComplexProjectData(),
        name: 'Test Project!@#$%^&*()_+{}|:<>?[]\\;\'",./'
      };

      // Should handle special characters in filename
      expect(() => {
        const fileName = specialCharProject.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        expect(fileName).not.toContain('!');
        expect(fileName).not.toContain('@');
      }).not.toThrow();
    });

    test('should handle large export data', () => {
      const largeProject = {
        ...createComplexProjectData(),
        dimensions: { width: 10000, length: 10000 }
      };

      const cuttingGuide = generateCuttingGuide(largeProject);

      // Should handle large datasets
      expect(cuttingGuide.totalTiles).toBeGreaterThan(10000);
      expect(cuttingGuide.instructions.length).toBeGreaterThan(1000);
    });
  });

  describe('Concurrent Operations', () => {
    test('should handle multiple simultaneous layout calculations', async () => {
      const projects = Array.from({ length: 5 }, (_, i) => ({
        ...createComplexProjectData(),
        id: `project-${i}`,
        name: `Project ${i}`
      }));

      // Should handle concurrent calculations
      const promises = projects.map(project =>
        Promise.resolve(generateCuttingGuide(project))
      );

      const results = await Promise.all(promises);
      expect(results).toHaveLength(5);
      results.forEach(result => {
        expect(result.totalTiles).toBeGreaterThan(0);
      });
    });
  });

  describe('Data Integrity', () => {
    test('should maintain data consistency across operations', () => {
      const projectData = createComplexProjectData();

      // Generate cutting guide
      const cuttingGuide1 = generateCuttingGuide(projectData);
      const cuttingGuide2 = generateCuttingGuide(projectData);

      // Results should be consistent
      expect(cuttingGuide1.totalTiles).toBe(cuttingGuide2.totalTiles);
      expect(cuttingGuide1.wholeTiles).toBe(cuttingGuide2.wholeTiles);
      expect(cuttingGuide1.cutTiles).toBe(cuttingGuide2.cutTiles);
    });

    test('should handle floating point precision issues', () => {
      const precisionProject = {
        ...createComplexProjectData(),
        dimensions: { width: 333.333, length: 666.666 },
        tileConfig: {
          ...createComplexProjectData().tileConfig,
          tileWidth: '33.333',
          tileHeight: '33.333'
        }
      };

      expect(() => generateCuttingGuide(precisionProject)).not.toThrow();

      const cuttingGuide = generateCuttingGuide(precisionProject);
      expect(cuttingGuide.totalTiles).toBeGreaterThan(0);
      expect(Number.isInteger(cuttingGuide.totalTiles)).toBe(true);
    });
  });
});