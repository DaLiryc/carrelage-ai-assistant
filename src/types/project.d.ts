// Project type definitions
import { MeasurementUnit } from '../screens/measurement/MeasurementScreen';

export interface ProjectData {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  userId?: string | null;
  roomType?: string;
  dimensions?: {
    width: number;
    length: number;
    height?: number;
  };
  unit?: string;
  images?: string[];
  tileConfig?: TileConfig;
  layoutResults?: any;
  measurements?: {
    width: string;
    length: string;
    height: string;
    unit: MeasurementUnit;
  };
}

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