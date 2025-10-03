import React, { createContext, useContext, ReactNode } from 'react';
import { MeasurementData, Point, CameraCalibration, IrregularRoomShape, MeasurementError } from '../types/project';
import { measurementErrorHandler } from '../utils/MeasurementErrorHandler';

// Measurement workflow state
export interface MeasurementWorkflowState {
  // Current step in the workflow
  currentStep: 'menu' | 'camera' | 'reference' | 'irregular' | 'calibration' | 'complete';

  // Project information
  projectId?: string;
  projectName?: string;

  // Captured data
  capturedImageUri?: string;
  referenceObjectLength?: number;
  calibrationData?: CameraCalibration;
  irregularShape?: IrregularRoomShape;
  measurementData?: MeasurementData;

  // UI state
  isLoading: boolean;
  error?: MeasurementError;
  showErrorDialog: boolean;

  // Workflow progress
  completedSteps: string[];
  totalSteps: number;
}

// Actions for the measurement workflow
export type MeasurementWorkflowAction =
  | { type: 'SET_PROJECT'; payload: { projectId: string; projectName?: string } }
  | { type: 'START_CAMERA_CAPTURE' }
  | { type: 'SET_CAPTURED_IMAGE'; payload: string }
  | { type: 'START_REFERENCE_MEASUREMENT' }
  | { type: 'SET_REFERENCE_DATA'; payload: { pixelLength: number; referenceLength: number } }
  | { type: 'START_IRREGULAR_SHAPE' }
  | { type: 'SET_IRREGULAR_SHAPE'; payload: { points: Point[]; area: number } }
  | { type: 'START_CALIBRATION' }
  | { type: 'COMPLETE_CALIBRATION'; payload: MeasurementData }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: MeasurementError }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SHOW_ERROR_DIALOG' }
  | { type: 'HIDE_ERROR_DIALOG' }
  | { type: 'RESET_WORKFLOW' }
  | { type: 'GO_TO_STEP'; payload: MeasurementWorkflowState['currentStep'] };

// Initial state
const initialState: MeasurementWorkflowState = {
  currentStep: 'menu',
  isLoading: false,
  showErrorDialog: false,
  completedSteps: [],
  totalSteps: 4,
};

// Reducer function
function measurementWorkflowReducer(
  state: MeasurementWorkflowState,
  action: MeasurementWorkflowAction
): MeasurementWorkflowState {
  switch (action.type) {
    case 'SET_PROJECT':
      return {
        ...state,
        projectId: action.payload.projectId,
        projectName: action.payload.projectName,
      };

    case 'START_CAMERA_CAPTURE':
      return {
        ...state,
        currentStep: 'camera',
        error: undefined,
        showErrorDialog: false,
      };

    case 'SET_CAPTURED_IMAGE':
      return {
        ...state,
        capturedImageUri: action.payload,
        completedSteps: [...state.completedSteps.filter(s => s !== 'camera'), 'camera'],
      };

    case 'START_REFERENCE_MEASUREMENT':
      return {
        ...state,
        currentStep: 'reference',
      };

    case 'SET_REFERENCE_DATA':
      const calibrationData: CameraCalibration = {
        referenceObjectLength: action.payload.referenceLength,
        pixelLength: action.payload.pixelLength,
        calibrationRatio: action.payload.pixelLength / action.payload.referenceLength,
        calibrationDate: new Date().toISOString(),
        imageUri: state.capturedImageUri,
      };

      return {
        ...state,
        currentStep: 'irregular',
        referenceObjectLength: action.payload.referenceLength,
        calibrationData,
        completedSteps: [...state.completedSteps.filter(s => s !== 'reference'), 'reference'],
      };

    case 'START_IRREGULAR_SHAPE':
      return {
        ...state,
        currentStep: 'irregular',
      };

    case 'SET_IRREGULAR_SHAPE':
      const irregularShape: IrregularRoomShape = {
        points: action.payload.points,
        area: action.payload.area / 100, // Convert from cm² to m²
        pixelToMeterRatio: state.calibrationData?.calibrationRatio,
        referenceObjectLength: state.referenceObjectLength,
      };

      return {
        ...state,
        currentStep: 'calibration',
        irregularShape,
        completedSteps: [...state.completedSteps.filter(s => s !== 'irregular'), 'irregular'],
      };

    case 'START_CALIBRATION':
      return {
        ...state,
        currentStep: 'calibration',
      };

    case 'COMPLETE_CALIBRATION':
      return {
        ...state,
        currentStep: 'complete',
        measurementData: action.payload,
        completedSteps: [...state.completedSteps.filter(s => s !== 'calibration'), 'calibration'],
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: undefined,
      };

    case 'SHOW_ERROR_DIALOG':
      return {
        ...state,
        showErrorDialog: true,
      };

    case 'HIDE_ERROR_DIALOG':
      return {
        ...state,
        showErrorDialog: false,
      };

    case 'RESET_WORKFLOW':
      return {
        ...initialState,
        projectId: state.projectId,
        projectName: state.projectName,
      };

    case 'GO_TO_STEP':
      return {
        ...state,
        currentStep: action.payload,
        error: undefined,
        showErrorDialog: false,
      };

    default:
      return state;
  }
}

// Context interface
interface MeasurementWorkflowContextType {
  state: MeasurementWorkflowState;
  dispatch: React.Dispatch<MeasurementWorkflowAction>;

  // Helper functions
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  handleError: (error: MeasurementError) => void;
  clearError: () => void;
  resetWorkflow: () => void;
  isStepCompleted: (step: string) => boolean;
  getProgressPercentage: () => number;
}

// Create context
const MeasurementWorkflowContext = createContext<MeasurementWorkflowContextType | undefined>(undefined);

// Provider component
interface MeasurementWorkflowProviderProps {
  children: ReactNode;
}

// Action handlers for state management
const measurementActions = {
  setProject: (state: MeasurementWorkflowState, payload: { projectId: string; projectName?: string }): MeasurementWorkflowState => ({
    ...state,
    projectId: payload.projectId,
    projectName: payload.projectName,
  }),

  startCameraCapture: (state: MeasurementWorkflowState): MeasurementWorkflowState => ({
    ...state,
    currentStep: 'camera',
    error: undefined,
    showErrorDialog: false,
  }),

  setCapturedImage: (state: MeasurementWorkflowState, payload: string): MeasurementWorkflowState => ({
    ...state,
    capturedImageUri: payload,
    completedSteps: [...state.completedSteps.filter(s => s !== 'camera'), 'camera'],
  }),

  startReferenceMeasurement: (state: MeasurementWorkflowState): MeasurementWorkflowState => ({
    ...state,
    currentStep: 'reference',
  }),

  setReferenceData: (state: MeasurementWorkflowState, payload: { pixelLength: number; referenceLength: number }): MeasurementWorkflowState => {
    const calibrationData: CameraCalibration = {
      referenceObjectLength: payload.referenceLength,
      pixelLength: payload.pixelLength,
      calibrationRatio: payload.pixelLength / payload.referenceLength,
      calibrationDate: new Date().toISOString(),
      imageUri: state.capturedImageUri,
    };

    return {
      ...state,
      currentStep: 'irregular',
      referenceObjectLength: payload.referenceLength,
      calibrationData,
      completedSteps: [...state.completedSteps.filter(s => s !== 'reference'), 'reference'],
    };
  },

  startIrregularShape: (state: MeasurementWorkflowState): MeasurementWorkflowState => ({
    ...state,
    currentStep: 'irregular',
  }),

  setIrregularShape: (state: MeasurementWorkflowState, payload: { points: Point[]; area: number }): MeasurementWorkflowState => {
    const irregularShape: IrregularRoomShape = {
      points: payload.points,
      area: payload.area / 100, // Convert from cm² to m²
      pixelToMeterRatio: state.calibrationData?.calibrationRatio,
      referenceObjectLength: state.referenceObjectLength,
    };

    return {
      ...state,
      currentStep: 'calibration',
      irregularShape,
      completedSteps: [...state.completedSteps.filter(s => s !== 'irregular'), 'irregular'],
    };
  },

  startCalibration: (state: MeasurementWorkflowState): MeasurementWorkflowState => ({
    ...state,
    currentStep: 'calibration',
  }),

  completeCalibration: (state: MeasurementWorkflowState, payload: MeasurementData): MeasurementWorkflowState => ({
    ...state,
    currentStep: 'complete',
    measurementData: payload,
    completedSteps: [...state.completedSteps.filter(s => s !== 'calibration'), 'calibration'],
  }),

  setLoading: (state: MeasurementWorkflowState, payload: boolean): MeasurementWorkflowState => ({
    ...state,
    isLoading: payload,
  }),

  setError: (state: MeasurementWorkflowState, payload: MeasurementError): MeasurementWorkflowState => ({
    ...state,
    error: payload,
  }),

  clearError: (state: MeasurementWorkflowState): MeasurementWorkflowState => ({
    ...state,
    error: undefined,
  }),

  showErrorDialog: (state: MeasurementWorkflowState): MeasurementWorkflowState => ({
    ...state,
    showErrorDialog: true,
  }),

  hideErrorDialog: (state: MeasurementWorkflowState): MeasurementWorkflowState => ({
    ...state,
    showErrorDialog: false,
  }),

  resetWorkflow: (state: MeasurementWorkflowState): MeasurementWorkflowState => ({
    ...initialState,
    projectId: state.projectId,
    projectName: state.projectName,
  }),

  goToStep: (state: MeasurementWorkflowState, payload: MeasurementWorkflowState['currentStep']): MeasurementWorkflowState => ({
    ...state,
    currentStep: payload,
    error: undefined,
    showErrorDialog: false,
  }),
};

export const MeasurementWorkflowProvider: React.FC<MeasurementWorkflowProviderProps> = ({ children }) => {
  const [state, setState] = React.useState<MeasurementWorkflowState>(initialState);

  // Dispatch function that handles actions
  const dispatch = (action: MeasurementWorkflowAction) => {
    setState(prevState => {
      switch (action.type) {
        case 'SET_PROJECT':
          return measurementActions.setProject(prevState, action.payload);
        case 'START_CAMERA_CAPTURE':
          return measurementActions.startCameraCapture(prevState);
        case 'SET_CAPTURED_IMAGE':
          return measurementActions.setCapturedImage(prevState, action.payload);
        case 'START_REFERENCE_MEASUREMENT':
          return measurementActions.startReferenceMeasurement(prevState);
        case 'SET_REFERENCE_DATA':
          return measurementActions.setReferenceData(prevState, action.payload);
        case 'START_IRREGULAR_SHAPE':
          return measurementActions.startIrregularShape(prevState);
        case 'SET_IRREGULAR_SHAPE':
          return measurementActions.setIrregularShape(prevState, action.payload);
        case 'START_CALIBRATION':
          return measurementActions.startCalibration(prevState);
        case 'COMPLETE_CALIBRATION':
          return measurementActions.completeCalibration(prevState, action.payload);
        case 'SET_LOADING':
          return measurementActions.setLoading(prevState, action.payload);
        case 'SET_ERROR':
          return measurementActions.setError(prevState, action.payload);
        case 'CLEAR_ERROR':
          return measurementActions.clearError(prevState);
        case 'SHOW_ERROR_DIALOG':
          return measurementActions.showErrorDialog(prevState);
        case 'HIDE_ERROR_DIALOG':
          return measurementActions.hideErrorDialog(prevState);
        case 'RESET_WORKFLOW':
          return measurementActions.resetWorkflow(prevState);
        case 'GO_TO_STEP':
          return measurementActions.goToStep(prevState, action.payload);
        default:
          return prevState;
      }
    });
  };

  const goToNextStep = () => {
    const stepOrder: MeasurementWorkflowState['currentStep'][] = ['menu', 'camera', 'reference', 'irregular', 'calibration', 'complete'];
    const currentIndex = stepOrder.indexOf(state.currentStep);
    if (currentIndex < stepOrder.length - 1) {
      dispatch({ type: 'GO_TO_STEP', payload: stepOrder[currentIndex + 1] });
    }
  };

  const goToPreviousStep = () => {
    const stepOrder: MeasurementWorkflowState['currentStep'][] = ['menu', 'camera', 'reference', 'irregular', 'calibration', 'complete'];
    const currentIndex = stepOrder.indexOf(state.currentStep);
    if (currentIndex > 0) {
      dispatch({ type: 'GO_TO_STEP', payload: stepOrder[currentIndex - 1] });
    }
  };

  const handleError = (error: MeasurementError) => {
    dispatch({ type: 'SET_ERROR', payload: error });
    dispatch({ type: 'SHOW_ERROR_DIALOG' });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
    dispatch({ type: 'HIDE_ERROR_DIALOG' });
  };

  const resetWorkflow = () => {
    dispatch({ type: 'RESET_WORKFLOW' });
  };

  const isStepCompleted = (step: string): boolean => {
    return state.completedSteps.includes(step);
  };

  const getProgressPercentage = (): number => {
    return (state.completedSteps.length / state.totalSteps) * 100;
  };

  const contextValue: MeasurementWorkflowContextType = {
    state,
    dispatch,
    goToNextStep,
    goToPreviousStep,
    handleError,
    clearError,
    resetWorkflow,
    isStepCompleted,
    getProgressPercentage,
  };

  return (
    <MeasurementWorkflowContext.Provider value={contextValue}>
      {children}
    </MeasurementWorkflowContext.Provider>
  );
};

// Custom hook to use the measurement workflow context
export const useMeasurementWorkflow = (): MeasurementWorkflowContextType => {
  const context = useContext(MeasurementWorkflowContext);
  if (context === undefined) {
    throw new Error('useMeasurementWorkflow must be used within a MeasurementWorkflowProvider');
  }
  return context;
};

export default MeasurementWorkflowContext;