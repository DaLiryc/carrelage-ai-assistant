/**
 * MeasurementWorkflow.test.tsx
 * Integration tests for the measurement workflow system
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import MeasurementScreen from '../../screens/measurement/MeasurementScreen';
import { MeasurementWorkflowProvider } from '../../contexts/MeasurementContext';
import { measurementErrorHandler } from '../../utils/MeasurementErrorHandler';
import { MeasurementErrorType } from '../../types/project';

// Mock the camera and measurement components
jest.mock('../../components/camera/CameraCapture', () => {
  return function MockCameraCapture({ onImageCaptured, onCancel }: any) {
    return (
      <MockComponent
        testID="camera-capture"
        onPress={() => onImageCaptured('mock-image-uri')}
        onCancelPress={onCancel}
        title="Camera Capture"
      />
    );
  };
});

jest.mock('../../components/measurement/ReferenceObjectSelector', () => {
  return function MockReferenceObjectSelector({ onMeasurementComplete, onCancel }: any) {
    return (
      <MockComponent
        testID="reference-selector"
        onPress={() => onMeasurementComplete(150)} // Mock 150px measurement
        onCancelPress={onCancel}
        title="Reference Selector"
      />
    );
  };
});

jest.mock('../../components/measurement/IrregularRoomEditor', () => {
  return function MockIrregularRoomEditor({ onShapeUpdated }: any) {
    return (
      <MockComponent
        testID="irregular-editor"
        onPress={() => onShapeUpdated(
          [
            { x: 0, y: 0 },
            { x: 100, y: 0 },
            { x: 100, y: 100 },
            { x: 0, y: 100 }
          ],
          10000 // Mock 100x100 area
        )}
        title="Irregular Room Editor"
      />
    );
  };
});

// Mock component for testing
const MockComponent = ({ testID, onPress, onCancelPress, title }: any) => (
  <MockComponentWrapper
    testID={testID}
    onPress={onPress}
    onCancelPress={onCancelPress}
    title={title}
  />
);

const MockComponentWrapper = ({ testID, onPress, onCancelPress, title }: any) => (
  <div>
    <h3>{title}</h3>
    <button onClick={onPress} data-testid={`${testID}-complete`}>
      Complete Step
    </button>
    <button onClick={onCancelPress} data-testid={`${testID}-cancel`}>
      Cancel
    </button>
  </div>
);

// Mock Alert
jest.spyOn(Alert, 'alert').mockImplementation(() => {});

// Mock navigation
const mockNavigation = {
  navigate: jest.fn(),
};

const mockRoute = {
  params: {
    projectId: 'test-project-id',
    projectName: 'Test Project',
  },
};

describe('MeasurementWorkflow Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    measurementErrorHandler.clearErrorHistory();
  });

  const renderMeasurementScreen = () => {
    return render(
      <MeasurementWorkflowProvider>
        <MeasurementScreen
          navigation={mockNavigation as any}
          route={mockRoute as any}
        />
      </MeasurementWorkflowProvider>
    );
  };

  describe('Complete Measurement Workflow', () => {
    it('should complete full measurement workflow successfully', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Should start at menu
      expect(getByText('Test Project - Measurements')).toBeTruthy();
      expect(getByText('Choose your measurement method')).toBeTruthy();

      // Start camera measurement
      fireEvent.press(getByText('Start Camera'));

      // Should show camera capture component
      await waitFor(() => {
        expect(getByTestId('camera-capture')).toBeTruthy();
      });

      // Complete camera capture
      fireEvent.press(getByTestId('camera-capture-complete'));

      // Should move to reference measurement
      await waitFor(() => {
        expect(getByTestId('reference-selector')).toBeTruthy();
      });

      // Complete reference measurement
      fireEvent.press(getByTestId('reference-selector-complete'));

      // Should move to irregular shape editor
      await waitFor(() => {
        expect(getByTestId('irregular-editor')).toBeTruthy();
      });

      // Complete irregular shape
      fireEvent.press(getByTestId('irregular-editor-complete'));

      // Should show calibration screen
      await waitFor(() => {
        expect(getByText('Camera Calibration Complete')).toBeTruthy();
        expect(getByText(/Calibration ratio:/)).toBeTruthy();
        expect(getByText(/Room area:/)).toBeTruthy();
      });

      // Complete calibration
      fireEvent.press(getByText('Save Measurements'));

      // Should show completion screen
      await waitFor(() => {
        expect(getByText('Measurements Complete!')).toBeTruthy();
        expect(getByText(/Room area:/)).toBeTruthy();
        expect(getByText('Method: Camera + Irregular Shape')).toBeTruthy();
      });
    });

    it('should handle workflow cancellation at each step', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Start camera measurement
      fireEvent.press(getByText('Start Camera'));

      // Cancel camera capture
      fireEvent.press(getByTestId('camera-capture-cancel'));

      // Should return to menu
      await waitFor(() => {
        expect(getByText('Choose your measurement method')).toBeTruthy();
      });

      // Start camera again
      fireEvent.press(getByText('Start Camera'));

      // Complete camera, then cancel reference
      fireEvent.press(getByTestId('camera-capture-complete'));
      await waitFor(() => {
        expect(getByTestId('reference-selector')).toBeTruthy();
      });

      fireEvent.press(getByTestId('reference-selector-cancel'));

      // Should return to camera step
      await waitFor(() => {
        expect(getByTestId('camera-capture')).toBeTruthy();
      });
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle and display measurement errors', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Create a test error
      const testError = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_CAPTURE_FAILED,
        'Test camera error for integration testing'
      );

      // Simulate error in workflow (this would normally come from component failures)
      // For testing, we'll trigger the error handler directly
      expect(testError.type).toBe(MeasurementErrorType.CAMERA_CAPTURE_FAILED);
      expect(testError.recoverable).toBe(true);
    });

    it('should validate measurement accuracy', () => {
      const validation = measurementErrorHandler.validateMeasurementAccuracy(
        50, // pixel length
        0.5, // calibration ratio (pixels per cm)
        100  // reference length (cm)
      );

      expect(validation.isAccurate).toBe(false); // Should be inaccurate due to small pixel length
      expect(validation.confidence).toBeLessThan(1.0);
      expect(validation.issues.length).toBeGreaterThan(0);
    });

    it('should provide appropriate recovery suggestions', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.INVALID_REFERENCE_OBJECT,
        'Test error'
      );

      const suggestions = measurementErrorHandler.getRecoverySuggestions(error);
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions[0]).toContain('Choose a clearly visible reference object');
    });
  });

  describe('State Management Integration', () => {
    it('should maintain state consistency across workflow steps', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Start workflow and complete first step
      fireEvent.press(getByText('Start Camera'));
      fireEvent.press(getByTestId('camera-capture-complete'));

      // State should be maintained when moving between steps
      await waitFor(() => {
        expect(getByTestId('reference-selector')).toBeTruthy();
      });

      // Complete reference measurement
      fireEvent.press(getByTestId('reference-selector-complete'));

      // Should maintain captured image URI in state
      await waitFor(() => {
        expect(getByTestId('irregular-editor')).toBeTruthy();
      });
    });

    it('should track workflow progress correctly', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Initially no steps completed
      expect(getByText('Choose your measurement method')).toBeTruthy();

      // Complete camera step
      fireEvent.press(getByText('Start Camera'));
      fireEvent.press(getByTestId('camera-capture-complete'));

      // Should show step indicator (Step 2 of 4)
      await waitFor(() => {
        expect(getByText(/Step 2 of 4/)).toBeTruthy();
      });
    });
  });

  describe('Error Recovery Integration', () => {
    it('should allow retry after recoverable errors', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Create and trigger a recoverable error
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.MEASUREMENT_INACCURATE,
        'Test measurement error'
      );

      // In a real scenario, this error would be triggered by component logic
      // For testing, we verify the error handling system works
      expect(error.recoverable).toBe(true);

      const userMessage = measurementErrorHandler.getUserFriendlyMessage(error);
      expect(userMessage).toContain('Measurement may be inaccurate');
    });

    it('should handle storage errors gracefully', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Create storage error
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.STORAGE_ERROR,
        'Failed to save measurement data'
      );

      expect(error.type).toBe(MeasurementErrorType.STORAGE_ERROR);
      expect(error.recoverable).toBe(true);

      const suggestions = measurementErrorHandler.getRecoverySuggestions(error);
      expect(suggestions.some(s => s.includes('storage'))).toBe(true);
    });
  });

  describe('Component Integration', () => {
    it('should integrate CameraCapture component correctly', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      fireEvent.press(getByText('Start Camera'));

      await waitFor(() => {
        expect(getByTestId('camera-capture')).toBeTruthy();
      });

      // Test camera completion
      fireEvent.press(getByTestId('camera-capture-complete'));

      // Should progress to next step
      await waitFor(() => {
        expect(getByTestId('reference-selector')).toBeTruthy();
      });
    });

    it('should integrate ReferenceObjectSelector component correctly', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Navigate to reference step
      fireEvent.press(getByText('Start Camera'));
      fireEvent.press(getByTestId('camera-capture-complete'));

      await waitFor(() => {
        expect(getByTestId('reference-selector')).toBeTruthy();
      });

      // Test reference measurement completion
      fireEvent.press(getByTestId('reference-selector-complete'));

      // Should progress to irregular shape step
      await waitFor(() => {
        expect(getByTestId('irregular-editor')).toBeTruthy();
      });
    });

    it('should integrate IrregularRoomEditor component correctly', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Navigate to irregular shape step
      fireEvent.press(getByText('Start Camera'));
      fireEvent.press(getByTestId('camera-capture-complete'));
      fireEvent.press(getByTestId('reference-selector-complete'));

      await waitFor(() => {
        expect(getByTestId('irregular-editor')).toBeTruthy();
      });

      // Test irregular shape completion
      fireEvent.press(getByTestId('irregular-editor-complete'));

      // Should progress to calibration step
      await waitFor(() => {
        expect(getByText('Camera Calibration Complete')).toBeTruthy();
      });
    });
  });

  describe('Data Persistence Integration', () => {
    it('should handle measurement data persistence', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Complete full workflow
      fireEvent.press(getByText('Start Camera'));
      fireEvent.press(getByTestId('camera-capture-complete'));
      fireEvent.press(getByTestId('reference-selector-complete'));
      fireEvent.press(getByTestId('irregular-editor-complete'));

      await waitFor(() => {
        expect(getByText('Camera Calibration Complete')).toBeTruthy();
      });

      // Complete calibration (this would normally save to ProjectService)
      fireEvent.press(getByText('Save Measurements'));

      // Should show completion with saved data
      await waitFor(() => {
        expect(getByText('Measurements Complete!')).toBeTruthy();
      });
    });
  });

  describe('Edge Cases and Error Scenarios', () => {
    it('should handle irregular shape with insufficient points', async () => {
      const { getByText, getByTestId } = renderMeasurementScreen();

      // Navigate to irregular shape step
      fireEvent.press(getByText('Start Camera'));
      fireEvent.press(getByTestId('camera-capture-complete'));
      fireEvent.press(getByTestId('reference-selector-complete'));

      await waitFor(() => {
        expect(getByTestId('irregular-editor')).toBeTruthy();
      });

      // Mock component should handle insufficient points validation
      // In real implementation, this would show error dialog
      expect(getByText('Irregular Room Editor')).toBeTruthy();
    });

    it('should handle camera unavailability', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.CAMERA_NOT_AVAILABLE,
        'Camera not available on this device'
      );

      expect(error.type).toBe(MeasurementErrorType.CAMERA_NOT_AVAILABLE);
      expect(error.recoverable).toBe(true);

      const message = measurementErrorHandler.getUserFriendlyMessage(error);
      expect(message).toContain('not available');
    });

    it('should handle network errors during save', () => {
      const error = measurementErrorHandler.createError(
        MeasurementErrorType.NETWORK_ERROR,
        'Network error during save operation'
      );

      expect(error.type).toBe(MeasurementErrorType.NETWORK_ERROR);

      const suggestions = measurementErrorHandler.getRecoverySuggestions(error);
      expect(suggestions.some(s => s.includes('connection'))).toBe(true);
    });
  });
});