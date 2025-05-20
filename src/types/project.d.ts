// Project type definitions
// Versioning: Each ProjectData object includes a `version` field. Increment the version on schema changes and update migration logic in storage utilities.
import { MeasurementUnit } from '../screens/measurement/MeasurementScreen';
import { TileConfig } from './tileConfig';

// Define the structure for Room Dimensions
export interface RoomDimensions {
  width: number; // in meters
  length: number; // in meters
  height?: number; // optional, in meters
  // Add other relevant dimension properties if any, e.g., unit: 'm' | 'cm' | 'ft'
}

export interface ProjectData {
  id: string;
  name: string;
  description?: string;
  dimensions: RoomDimensions; // Use the RoomDimensions interface
  tileConfig?: TileConfig;
  imageUri?: string;
  createdAt: string; 
  updatedAt: string;
  userId: string;
  area?: number; // Calculated area, in square meters
  isArchived?: boolean;
  tags?: string[];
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

export interface TileConfig {
  tileWidth: string;
  tileLength: string;
  groutWidth: string;
  pattern: string;
}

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