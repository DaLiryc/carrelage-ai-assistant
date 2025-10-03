/**
 * MeasurementScreen.tsx
 * Enhanced screen for taking room measurements with camera, irregular shapes, and reference objects.
 */
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Button, Text, Card } from 'react-native-paper';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import CameraCapture from '../../components/camera/CameraCapture';
import ReferenceObjectSelector from '../../components/measurement/ReferenceObjectSelector';
import IrregularRoomEditor from '../../components/measurement/IrregularRoomEditor';
import { MeasurementData, Point, CameraCalibration, IrregularRoomShape, MeasurementErrorType, MeasurementError } from '../../types/project';
import { updateProjectMeasurementData, updateProjectIrregularShape, updateProjectCameraCalibration, MeasurementUnit } from '../../services/firebase/ProjectService';
import { measurementErrorHandler } from '../../utils/MeasurementErrorHandler';

type MeasurementScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Measurements'>;

interface Props {
  navigation: MeasurementScreenNavigationProp;
  route: {
    params?: {
      projectId?: string;
      projectName?: string;
    };
  };
}

type MeasurementStep = 'menu' | 'camera' | 'reference' | 'irregular' | 'calibration' | 'complete';

interface MeasurementState {
  currentStep: MeasurementStep;
  capturedImageUri?: string;
  referenceObjectLength?: number;
  calibrationData?: CameraCalibration;
  irregularShape?: IrregularRoomShape;
  measurementData?: Partial<MeasurementData>;
  isLoading: boolean;
  error?: MeasurementError;
  showErrorDialog: boolean;
}

const MeasurementScreen: React.FC<Props> = ({ navigation, route }) => {
  const { projectId, projectName } = route.params || {};

  const [state, setState] = useState<MeasurementState>({
    currentStep: 'menu',
    isLoading: false,
    showErrorDialog: false,
  });

  // Reset state when component mounts
  React.useEffect(() => {
    setState({
      currentStep: 'menu',
      isLoading: false,
      showErrorDialog: false,
    });
  }, []);

  const handleCameraCapture = (imageUri: string) => {
    setState(prev => ({
      ...prev,
      currentStep: 'reference',
      capturedImageUri: imageUri,
    }));
  };

  const handleReferenceMeasurement = (pixelLength: number) => {
    Alert.alert(
      'Reference Object Length',
      'Enter the real-world length of the measured object (in cm):',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: () => {
            // For now, use a default value - in a real app you'd get this from user input
            const realLength = 100; // Default 100cm reference object
            setState(prev => ({
              ...prev,
              currentStep: 'irregular',
              referenceObjectLength: realLength,
              calibrationData: {
                referenceObjectLength: realLength,
                pixelLength: pixelLength,
                calibrationRatio: pixelLength / realLength,
                calibrationDate: new Date().toISOString(),
                imageUri: prev.capturedImageUri,
              },
            }));
          }
        }
      ]
    );
  };

  const handleIrregularShapeComplete = async (points: Point[], area: number) => {
    try {
      if (points.length < 3) {
        const error = measurementErrorHandler.createError(
          MeasurementErrorType.IRREGULAR_SHAPE_TOO_COMPLEX,
          'At least 3 points are required for room shape measurement'
        );
        setState(prev => ({
          ...prev,
          error,
          showErrorDialog: true
        }));
        return;
      }

      if (points.length > 10) {
        const error = measurementErrorHandler.createError(
          MeasurementErrorType.IRREGULAR_SHAPE_TOO_COMPLEX,
          'Too many points selected. Please use 3-10 points for best results.'
        );
        setState(prev => ({
          ...prev,
          error,
          showErrorDialog: true
        }));
        return;
      }

      setState(prev => ({ ...prev, isLoading: true }));

      const currentState = state; // Capture current state
      const irregularShape: IrregularRoomShape = {
        points,
        area: area / 100, // Convert from cm² to m² (approximate)
        pixelToMeterRatio: currentState.calibrationData?.calibrationRatio,
        referenceObjectLength: currentState.referenceObjectLength,
      };

      setState(prev => ({
        ...prev,
        irregularShape,
        currentStep: 'calibration',
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error processing irregular shape:', error);
      const measurementError = measurementErrorHandler.createError(
        MeasurementErrorType.CALIBRATION_FAILED,
        'Failed to process room shape',
        error
      );
      setState(prev => ({
        ...prev,
        error: measurementError,
        showErrorDialog: true,
        isLoading: false
      }));
    }
  };

  const handleCalibrationComplete = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      const currentState = state; // Capture current state
      if (!projectId || !currentState.irregularShape || !currentState.calibrationData) {
        throw new Error('Missing required data for calibration');
      }

      // Validate measurement accuracy
      const accuracyValidation = measurementErrorHandler.validateMeasurementAccuracy(
        currentState.calibrationData.pixelLength,
        currentState.calibrationData.calibrationRatio,
        currentState.calibrationData.referenceObjectLength
      );

      if (!accuracyValidation.isAccurate) {
        const error = measurementErrorHandler.createError(
          MeasurementErrorType.MEASUREMENT_INACCURATE,
          'Measurement accuracy is below acceptable threshold',
          accuracyValidation.issues
        );
        setState(prev => ({
          ...prev,
          error,
          showErrorDialog: true,
          isLoading: false
        }));
        return;
      }

      // Update project with irregular shape data
      await updateProjectIrregularShape(projectId, currentState.irregularShape);

      // Update project with camera calibration data
      await updateProjectCameraCalibration(projectId, currentState.calibrationData);

      // Create measurement data
      const measurementData: MeasurementData = {
        width: Math.sqrt(currentState.irregularShape.area * 1.2) * 100, // Convert to cm
        length: Math.sqrt(currentState.irregularShape.area / 1.2) * 100, // Convert to cm
        unit: MeasurementUnit.CM,
        irregularShape: currentState.irregularShape,
        cameraCalibration: currentState.calibrationData,
        method: 'irregular_shape',
        measuredAt: new Date().toISOString(),
      };

      // Update project with measurement data
      await updateProjectMeasurementData(projectId, measurementData);

      setState(prev => ({
        ...prev,
        currentStep: 'complete',
        measurementData,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error completing calibration:', error);
      const measurementError = measurementErrorHandler.createError(
        MeasurementErrorType.STORAGE_ERROR,
        'Failed to save measurement data',
        error
      );
      setState(prev => ({
        ...prev,
        error: measurementError,
        showErrorDialog: true,
        isLoading: false
      }));
    }
  };

  const handleManualEntry = () => {
    // Navigate to manual measurement entry (could be a separate screen)
    Alert.alert('Manual Entry', 'Manual measurement entry would be implemented here.');
  };

  const handleStartOver = () => {
    setState({
      currentStep: 'menu',
      isLoading: false,
      showErrorDialog: false,
    });
  };

  const renderErrorDialog = () => {
    if (!state.showErrorDialog || !state.error) return null;

    const userMessage = measurementErrorHandler.getUserFriendlyMessage(state.error);
    const recoverySuggestions = measurementErrorHandler.getRecoverySuggestions(state.error);

    return (
      <View style={styles.errorDialog}>
        <View style={styles.errorContent}>
          <Text style={styles.errorTitle}>Measurement Error</Text>
          <Text style={styles.errorMessage}>{userMessage}</Text>

          {recoverySuggestions.length > 0 && (
            <View style={styles.recoverySection}>
              <Text style={styles.recoveryTitle}>Suggestions:</Text>
              {recoverySuggestions.map((suggestion, index) => (
                <Text key={index} style={styles.recoverySuggestion}>• {suggestion}</Text>
              ))}
            </View>
          )}

          <View style={styles.errorActions}>
            {state.error.recoverable ? (
              <Button
                mode="contained"
                onPress={() => setState(prev => ({ ...prev, showErrorDialog: false, error: undefined }))}
                style={styles.errorButton}
              >
                Try Again
              </Button>
            ) : (
              <Button
                mode="outlined"
                onPress={() => setState(prev => ({ ...prev, currentStep: 'menu', showErrorDialog: false, error: undefined }))}
                style={styles.errorButton}
              >
                Back to Menu
              </Button>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderStepContent = () => {
    switch (state.currentStep) {
      case 'camera':
        return (
          <CameraCapture
            onImageCaptured={handleCameraCapture}
            onCancel={() => setState(prev => ({ ...prev, currentStep: 'menu' }))}
          />
        );

      case 'reference':
        return state.capturedImageUri ? (
          <ReferenceObjectSelector
            imageUri={state.capturedImageUri}
            onMeasurementComplete={handleReferenceMeasurement}
            onCancel={() => setState(prev => ({ ...prev, currentStep: 'camera' }))}
          />
        ) : null;

      case 'irregular':
        return (
          <IrregularRoomEditor
            onShapeUpdated={handleIrregularShapeComplete}
            initialPoints={state.irregularShape?.points}
          />
        );

      case 'calibration':
        return (
          <View style={styles.calibrationContainer}>
            <Text style={styles.title}>Camera Calibration Complete</Text>
            <Text style={styles.subtitle}>
              Calibration ratio: {state.calibrationData?.calibrationRatio?.toFixed(2)} pixels/cm
            </Text>
            <Text style={styles.subtitle}>
              Room area: {state.irregularShape?.area?.toFixed(2)} m²
            </Text>

            {state.isLoading ? (
              <Text style={styles.loadingText}>Processing...</Text>
            ) : (
              <Button
                mode="contained"
                onPress={handleCalibrationComplete}
                style={styles.button}
              >
                Save Measurements
              </Button>
            )}
          </View>
        );

      case 'complete':
        return (
          <View style={styles.completeContainer}>
            <Text style={styles.title}>Measurements Complete!</Text>
            <Text style={styles.subtitle}>
              Room area: {state.irregularShape?.area?.toFixed(2)} m²
            </Text>
            <Text style={styles.subtitle}>
              Method: Camera + Irregular Shape
            </Text>

            <View style={styles.completeActions}>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('TileConfig', { projectData: undefined })}
                style={styles.button}
              >
                Configure Tiles
              </Button>
              <Button
                mode="outlined"
                onPress={handleStartOver}
                style={styles.button}
              >
                New Measurement
              </Button>
            </View>
          </View>
        );

      default:
        return (
          <View style={styles.menuContainer}>
            <Text style={styles.title}>
              {projectName ? `${projectName} - Measurements` : 'Room Measurements'}
            </Text>
            <Text style={styles.subtitle}>Choose your measurement method</Text>

            <Card style={styles.methodCard}>
              <Card.Content>
                <Text style={styles.methodTitle}>Camera Measurement</Text>
                <Text style={styles.methodDescription}>
                  Take a photo and measure irregular room shapes with camera calibration
                </Text>
                <Button
                  mode="contained"
                  onPress={() => setState(prev => ({ ...prev, currentStep: 'camera' }))}
                  style={styles.methodButton}
                >
                  Start Camera
                </Button>
              </Card.Content>
            </Card>

            <Card style={styles.methodCard}>
              <Card.Content>
                <Text style={styles.methodTitle}>Manual Entry</Text>
                <Text style={styles.methodDescription}>
                  Enter room dimensions manually
                </Text>
                <Button
                  mode="outlined"
                  onPress={handleManualEntry}
                  style={styles.methodButton}
                >
                  Enter Manually
                </Button>
              </Card.Content>
            </Card>
          </View>
        );
    }
  };

  const renderStepIndicator = () => {
    if (state.currentStep === 'menu' || state.currentStep === 'complete') return null;

    const steps = ['Camera', 'Reference', 'Shape', 'Calibrate'];
    const currentIndex = ['camera', 'reference', 'irregular', 'calibration'].indexOf(state.currentStep);

    return (
      <View style={styles.stepIndicator}>
        <Text style={styles.stepText}>
          Step {currentIndex + 1} of 4: {steps[currentIndex]}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.contentContainer}>
        {renderStepIndicator()}
        {renderStepContent()}
      </ScrollView>
      {renderErrorDialog()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
    color: '#666',
  },
  button: {
    marginTop: 16,
    width: '100%',
  },
  menuContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  methodCard: {
    marginBottom: 16,
    elevation: 4,
  },
  methodTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  methodDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  methodButton: {
    marginTop: 8,
  },
  stepIndicator: {
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  calibrationContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  completeContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  completeActions: {
    marginTop: 24,
  },
  loader: {
    marginTop: 24,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 24,
  },
  stepText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  errorDialog: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  errorContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
    margin: 20,
    maxWidth: 400,
    maxHeight: '80%',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
    lineHeight: 22,
  },
  recoverySection: {
    marginBottom: 20,
  },
  recoveryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  recoverySuggestion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    lineHeight: 20,
  },
  errorActions: {
    marginTop: 10,
  },
  errorButton: {
    marginTop: 8,
  },
});

export default MeasurementScreen;