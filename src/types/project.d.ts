// Project type definitions
// Versioning: Each ProjectData object includes a `version` field. Increment the version on schema changes and update migration logic in storage utilities.
import { MeasurementUnit } from '../services/firebase/ProjectService';
import { TileConfig } from './tileConfig';

// Define the structure for Room Dimensions
export interface RoomDimensions {
  width: number; // in meters
  length: number; // in meters
  height?: number; // optional, in meters
  // Add other relevant dimension properties if any, e.g., unit: 'm' | 'cm' | 'ft'
}

// Point interface for irregular room shapes
export interface Point {
  x: number;
  y: number;
}

// Irregular room shape data
export interface IrregularRoomShape {
  points: Point[];
  area: number; // in square meters
  pixelToMeterRatio?: number; // for camera calibration
  referenceObjectLength?: number; // length of reference object in meters
}

// Camera calibration data
export interface CameraCalibration {
  referenceObjectLength: number; // real-world length in meters
  pixelLength: number; // measured pixel length
  calibrationRatio: number; // pixels per meter
  calibrationDate: string;
  imageUri?: string;
}

// Error types for measurement operations
export enum MeasurementErrorType {
  CAMERA_PERMISSION_DENIED = 'CAMERA_PERMISSION_DENIED',
  CAMERA_NOT_AVAILABLE = 'CAMERA_NOT_AVAILABLE',
  CAMERA_CAPTURE_FAILED = 'CAMERA_CAPTURE_FAILED',
  INVALID_REFERENCE_OBJECT = 'INVALID_REFERENCE_OBJECT',
  IRREGULAR_SHAPE_TOO_COMPLEX = 'IRREGULAR_SHAPE_TOO_COMPLEX',
  CALIBRATION_FAILED = 'CALIBRATION_FAILED',
  MEASUREMENT_INACCURATE = 'MEASUREMENT_INACCURATE',
  STORAGE_ERROR = 'STORAGE_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
}

// Error details for measurement operations
export interface MeasurementError {
  type: MeasurementErrorType;
  message: string;
  details?: any;
  timestamp: string;
  recoverable: boolean;
}

// Enhanced measurement data structure
export interface MeasurementData {
  // Standard rectangular measurements
  width?: number;
  length?: number;
  height?: number;
  unit: MeasurementUnit;

  // Irregular room shape data
  irregularShape?: IrregularRoomShape;

  // Camera calibration data
  cameraCalibration?: CameraCalibration;

  // Measurement method used
  method: 'manual' | 'camera' | 'irregular_shape';

  // Additional metadata
  measuredAt: string;
  notes?: string;
}

export interface RoomData {
  id: string;
  name: string;
  roomType: string;
  dimensions: RoomDimensions;
  tileConfig?: TileConfig;
  area: number;
  notes?: string;
  isConnected?: boolean;
  connectedRooms?: string[]; // Array of room IDs this room connects to
}

export interface MultiRoomProject {
  mainRoom: RoomData;
  additionalRooms?: RoomData[];
  totalArea: number;
  sharedWalls?: {
    roomAId: string;
    roomBId: string;
    sharedLength: number;
  }[];
}

export interface ProjectData {
  id: string;
  name: string;
  description?: string;
  roomType?: string; // Type of room (kitchen, bathroom, etc.)
  measurements?: MeasurementData; // Enhanced measurement data
  dimensions?: RoomDimensions; // Legacy support - use measurements instead
  multiRoomData?: MultiRoomProject; // Multi-room layout support
  tileConfig?: TileConfig;
  imageUri?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  area?: number; // Calculated area, in square meters
  isArchived?: boolean;
  tags?: string[];
  projectType: 'single-room' | 'multi-room';
  // You can add more fields as your project evolves, for example:
  // customerInfo?: CustomerData;
  // estimateHistory?: Array<EstimateSnapshot>;
}

// Example of how you might structure CustomerData if needed
/*
export interface CustomerData {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
}
*/

// Example of how you might structure an EstimateSnapshot if needed
/*
export interface EstimateSnapshot {
  date: string;
  totalCost: number;
  materials: Array<{ name: string; quantity: number; cost: number }>;
  notes?: string;
}
*/

export interface Project {
  id: string;
  name: string;
  userId: string | null; // null for local-only projects
  createdAt: number;
  updatedAt: number;
  measurements?: {
    width: string;
    length: string;
    height: string;
    unit: MeasurementUnit;
  };
  tileConfig?: {
    tileWidth: string;
    tileLength: string;
    groutWidth: string;
    pattern: string;
  };
} 