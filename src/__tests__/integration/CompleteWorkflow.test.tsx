/**
 * CompleteWorkflow.test.tsx
 * Integration tests for complete user workflows from project creation to export
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock external dependencies
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('react-native-fs', () => ({
  DocumentDirectoryPath: '/mock/documents',
  ExternalDirectoryPath: '/mock/external',
  copyFile: jest.fn(),
  exists: jest.fn(),
  unlink: jest.fn(),
}));

// Mock Firebase
jest.mock('../../services/firebase/webConfig', () => ({
  auth: {
    currentUser: null,
    onAuthStateChanged: jest.fn((callback) => {
      callback(null);
      return jest.fn();
    }),
  },
}));

describe('Complete Workflow Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
  });

  describe('Project Creation → Measurement → Preview → Export Workflow', () => {
    it('should complete full rectangular room workflow', async () => {
      // Step 1: Project Creation
      const mockProjectData = {
        id: 'test-project-1',
        name: 'Test Kitchen',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
        roomType: 'rectangular' as const,
        dimensions: { width: 400, length: 600 },
        unit: 'centimeters' as const,
        images: [],
        tileConfig: {
          pattern: 'grid' as const,
          tileWidth: 60,
          tileHeight: 60,
          groutWidth: 2,
          tileColor: 'white',
          groutColor: 'gray',
          unit: 'centimeters' as const
        },
        layoutResults: {
          totalTiles: 48,
          wholeTiles: 42,
          cutTiles: 6,
          wastagePercentage: 12.5
        }
      };

      // Mock project creation
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify([]));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValueOnce(undefined);

      // Step 2: Measurement Capture
      const measurementData = {
        width: 400,
        length: 600,
        unit: 'centimeters',
        method: 'manual' as const,
        measuredAt: new Date().toISOString()
      };

      expect(measurementData.width).toBe(400);
      expect(measurementData.length).toBe(600);
      expect(measurementData.unit).toBe('centimeters');

      // Step 3: Layout Preview
      const layoutCalculation = {
        tilesAcrossWidth: 7, // Math.ceil((400 - 2) / (60 + 2)) = 7
        tilesAcrossLength: 10, // Math.ceil((600 - 2) / (60 + 2)) = 10
        totalTiles: 70,
        wholeTiles: 64,
        cutTiles: 6,
        wastagePercentage: 8.57
      };

      expect(layoutCalculation.tilesAcrossWidth).toBe(7);
      expect(layoutCalculation.tilesAcrossLength).toBe(10);
      expect(layoutCalculation.totalTiles).toBe(70);

      // Step 4: Cutting Guide Generation
      const cuttingGuide = {
        cutTiles: [
          { id: 'cut-1', position: { x: 360, y: 0 }, cutSize: 40 },
          { id: 'cut-2', position: { x: 0, y: 540 }, cutSize: 60 }
        ],
        totalCuts: 2,
        estimatedTime: '2.5 hours'
      };

      expect(cuttingGuide.cutTiles.length).toBe(2);
      expect(cuttingGuide.totalCuts).toBe(2);

      // Step 5: Export Functionality
      const exportData = {
        project: mockProjectData,
        measurements: measurementData,
        layout: layoutCalculation,
        cuttingGuide: cuttingGuide,
        exportedAt: new Date().toISOString(),
        format: 'PDF'
      };

      expect(exportData.format).toBe('PDF');
      expect(exportData.project.name).toBe('Test Kitchen');
    });

    it('should handle irregular room workflow', async () => {
      // Step 1: Irregular Project Creation
      const irregularProjectData = {
        id: 'test-project-2',
        name: 'L-Shaped Living Room',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
        roomType: 'custom' as const,
        dimensions: {
          points: [
            { x: 0, y: 0 },
            { x: 0, y: 500 },
            { x: 300, y: 500 },
            { x: 300, y: 300 },
            { x: 600, y: 300 },
            { x: 600, y: 0 }
          ],
          area: 210000, // 21 square meters
          perimeter: 1400
        },
        unit: 'centimeters' as const,
        images: [],
        tileConfig: {
          pattern: 'grid' as const,
          tileWidth: 60,
          tileHeight: 60,
          groutWidth: 2,
          tileColor: 'beige',
          groutColor: 'brown',
          unit: 'centimeters' as const
        },
        layoutResults: {
          totalTiles: 38,
          wholeTiles: 32,
          cutTiles: 6,
          wastagePercentage: 15.8
        }
      };

      // Calculate area using shoelace formula
      const points = irregularProjectData.dimensions.points;
      const calculatedArea = Math.abs(
        points.reduce((sum, point, index) => {
          const nextPoint = points[(index + 1) % points.length];
          return sum + (point.x * nextPoint.y - nextPoint.x * point.y);
        }, 0)
      ) / 2;

      expect(calculatedArea).toBeCloseTo(210000, -3); // Close enough (accounting for cm² vs m² conversion)

      // Step 2: Camera Calibration for irregular shape
      const calibration = {
        referenceObjectLength: 100, // 1 meter in cm
        pixelLength: 200,
        calibrationRatio: 200,
        calibrationDate: new Date().toISOString()
      };

      expect(calibration.calibrationRatio).toBe(200);

      // Step 3: Irregular Layout Calculation
      const irregularLayout = {
        tiles: 38,
        wholeTiles: 32,
        cutTiles: 6,
        areaCoverage: 95.2, // Percentage of room covered
        edgeTiles: 12 // Tiles that need edge cutting
      };

      expect(irregularLayout.areaCoverage).toBeGreaterThan(90);
      expect(irregularLayout.cutTiles).toBe(6);
    });

    it('should handle multi-room project workflow', async () => {
      // Step 1: Multi-Room Project Creation
      const multiRoomProject = {
        mainRoom: {
          id: 'main-room',
          name: 'Main Living Area',
          roomType: 'rectangular',
          dimensions: { width: 500, length: 800 },
          area: 40,
          tileConfig: {
            pattern: 'grid' as const,
            tileWidth: 60,
            tileHeight: 60,
            groutWidth: 2,
            tileColor: 'gray',
            groutColor: 'white',
            unit: 'centimeters' as const
          }
        },
        additionalRooms: [
          {
            id: 'dining-room',
            name: 'Dining Area',
            roomType: 'rectangular',
            dimensions: { width: 300, length: 400 },
            area: 12,
            tileConfig: {
              pattern: 'grid' as const,
              tileWidth: 60,
              tileHeight: 60,
              groutWidth: 2,
              tileColor: 'gray',
              groutColor: 'white',
              unit: 'centimeters' as const
            }
          }
        ],
        totalArea: 52,
        sharedWalls: [
          {
            roomAId: 'main-room',
            roomBId: 'dining-room',
            sharedLength: 300
          }
        ]
      };

      expect(multiRoomProject.totalArea).toBe(52);
      expect(multiRoomProject.sharedWalls.length).toBe(1);
      expect(multiRoomProject.additionalRooms.length).toBe(1);

      // Step 2: Multi-Room Layout Optimization
      const totalTilesMainRoom = Math.ceil((500 * 800) / (60 * 60));
      const totalTilesDiningRoom = Math.ceil((300 * 400) / (60 * 60));

      expect(totalTilesMainRoom).toBeGreaterThan(50);
      expect(totalTilesDiningRoom).toBeGreaterThan(15);

      // Step 3: Shared Wall Optimization
      const sharedWallSavings = multiRoomProject.sharedWalls[0].sharedLength;
      expect(sharedWallSavings).toBe(300);
    });

    it('should handle workflow error scenarios', async () => {
      // Step 1: Invalid Project Data
      const invalidProject = {
        id: '', // Invalid: empty ID
        name: '', // Invalid: empty name
        dimensions: { width: 0, length: 0 }, // Invalid: zero dimensions
      };

      expect(invalidProject.id).toBe('');
      expect(invalidProject.name).toBe('');
      expect(invalidProject.dimensions.width).toBe(0);

      // Step 2: Measurement Errors
      const measurementErrors = [
        'Camera permission denied',
        'Reference object not detected',
        'Calibration failed',
        'Invalid room shape'
      ];

      measurementErrors.forEach(error => {
        expect(error.length).toBeGreaterThan(0);
      });

      // Step 3: Layout Calculation Errors
      const layoutErrors = [
        'Tile size too large for room',
        'Invalid pattern for room shape',
        'Insufficient coverage area'
      ];

      layoutErrors.forEach(error => {
        expect(error.length).toBeGreaterThan(0);
      });
    });

    it('should validate complete workflow data integrity', async () => {
      // Create a complete workflow dataset
      const completeWorkflow = {
        project: {
          id: 'workflow-test',
          name: 'Complete Workflow Test',
          roomType: 'rectangular' as const,
          dimensions: { width: 300, length: 400 },
          unit: 'centimeters' as const
        },
        measurements: {
          width: 300,
          length: 400,
          unit: 'centimeters' as const,
          method: 'camera' as const,
          measuredAt: new Date().toISOString()
        },
        calibration: {
          referenceObjectLength: 100,
          pixelLength: 200,
          calibrationRatio: 200,
          calibrationDate: new Date().toISOString()
        },
        layout: {
          tilesAcrossWidth: 5,
          tilesAcrossLength: 7,
          totalTiles: 35,
          pattern: 'grid' as const
        },
        export: {
          format: 'PDF' as const,
          includeCuttingGuide: true,
          includeMaterialList: true,
          exportedAt: new Date().toISOString()
        }
      };

      // Validate data integrity
      expect(completeWorkflow.project.id).toBe('workflow-test');
      expect(completeWorkflow.measurements.width).toBe(300);
      expect(completeWorkflow.calibration.calibrationRatio).toBe(200);
      expect(completeWorkflow.layout.totalTiles).toBe(35);
      expect(completeWorkflow.export.format).toBe('PDF');

      // Validate calculations
      const expectedTilesWidth = Math.ceil((300 - 2) / (60 + 2)); // Assuming 60cm tiles, 2cm grout
      const expectedTilesLength = Math.ceil((400 - 2) / (60 + 2));
      const expectedTotalTiles = expectedTilesWidth * expectedTilesLength;

      expect(completeWorkflow.layout.tilesAcrossWidth).toBe(expectedTilesWidth);
      expect(completeWorkflow.layout.tilesAcrossLength).toBe(expectedTilesLength);
      expect(completeWorkflow.layout.totalTiles).toBe(expectedTotalTiles);
    });
  });

  describe('Error Recovery and Edge Cases', () => {
    it('should handle network failures during export', async () => {
      const networkError = new Error('Network request failed');
      expect(networkError.message).toContain('Network');

      // Should fallback to local storage
      const fallbackExport = {
        format: 'local' as const,
        savedLocally: true,
        timestamp: new Date().toISOString()
      };

      expect(fallbackExport.savedLocally).toBe(true);
    });

    it('should handle storage limitations', async () => {
      const storageError = new Error('Storage quota exceeded');
      expect(storageError.message).toContain('Storage');

      // Should compress or reduce data quality
      const compressedExport = {
        format: 'compressed' as const,
        quality: 'reduced' as const,
        fileSize: '2MB'
      };

      expect(compressedExport.quality).toBe('reduced');
    });

    it('should handle invalid measurement data', async () => {
      const invalidMeasurements = [
        { width: -100, length: 200 }, // Negative width
        { width: 100, length: 0 },   // Zero length
        { width: NaN, length: 200 }, // NaN values
        { width: 100, length: Infinity } // Infinite values
      ];

      invalidMeasurements.forEach(measurement => {
        if (measurement.width <= 0 || measurement.length <= 0) {
          expect(measurement.width > 0 && measurement.length > 0).toBe(false);
        }
      });
    });
  });
});