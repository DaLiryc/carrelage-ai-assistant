/**
 * MultiRoomLayoutManager.ts
 * Utility for managing multi-room tile layouts and calculations
 */

import { ProjectData, RoomData, MultiRoomProject, RoomDimensions } from '../../types/project';
import { TileConfig } from '../../types/tileConfig';

export interface MultiRoomCalculation {
  totalArea: number;
  totalTiles: number;
  totalCost: number;
  roomBreakdown: {
    roomId: string;
    roomName: string;
    area: number;
    tiles: number;
    cost: number;
  }[];
  sharedWallSavings?: {
    totalSavedTiles: number;
    description: string;
  };
}

/**
 * Create a multi-room project structure
 */
export function createMultiRoomProject(
  mainRoom: RoomData,
  additionalRooms?: RoomData[]
): MultiRoomProject {
  const allRooms = additionalRooms ? [mainRoom, ...additionalRooms] : [mainRoom];

  const totalArea = allRooms.reduce((total, room) => total + room.area, 0);

  return {
    mainRoom,
    additionalRooms,
    totalArea,
    sharedWalls: [] // Will be calculated based on room connections
  };
}

/**
 * Calculate tile requirements for multi-room projects
 */
export function calculateMultiRoomTiles(
  projectData: ProjectData
): MultiRoomCalculation {
  if (!projectData.multiRoomData) {
    throw new Error('Project does not contain multi-room data');
  }

  const { mainRoom, additionalRooms } = projectData.multiRoomData;
  const tileConfig = projectData.tileConfig;

  if (!tileConfig) {
    throw new Error('Tile configuration is required');
  }

  const allRooms = additionalRooms ? [mainRoom, ...additionalRooms] : [mainRoom];
  const roomBreakdown = [];
  let totalTiles = 0;
  let totalCost = 0;

  for (const room of allRooms) {
    const roomTiles = calculateRoomTiles(room, tileConfig);
    const roomCost = calculateRoomCost(roomTiles, tileConfig);

    roomBreakdown.push({
      roomId: room.id,
      roomName: room.name,
      area: room.area,
      tiles: roomTiles,
      cost: roomCost
    });

    totalTiles += roomTiles;
    totalCost += roomCost;
  }

  // Calculate shared wall savings
  const sharedWallSavings = calculateSharedWallSavings(projectData.multiRoomData);

  return {
    totalArea: projectData.multiRoomData.totalArea,
    totalTiles,
    totalCost,
    roomBreakdown,
    sharedWallSavings
  };
}

/**
 * Calculate tiles needed for a single room
 */
function calculateRoomTiles(room: RoomData, tileConfig: TileConfig): number {
  const { dimensions } = room;
  const { tileWidth, tileHeight } = tileConfig;

  // Convert to numbers
  const roomWidth = typeof dimensions.width === 'string' ? parseFloat(dimensions.width) : dimensions.width;
  const roomLength = typeof dimensions.length === 'string' ? parseFloat(dimensions.length) : dimensions.length;
  const tileWidthNum = typeof tileWidth === 'string' ? parseFloat(tileWidth) : tileWidth;
  const tileHeightNum = typeof tileHeight === 'string' ? parseFloat(tileHeight) : tileHeight;

  // Calculate base tiles needed
  const tilesAcrossWidth = Math.ceil(roomWidth / tileWidthNum);
  const tilesAcrossLength = Math.ceil(roomLength / tileHeightNum);
  const baseTiles = tilesAcrossWidth * tilesAcrossLength;

  // Add waste factor (typically 10%)
  const wasteFactor = 1.1;
  const tilesWithWaste = Math.ceil(baseTiles * wasteFactor);

  return tilesWithWaste;
}

/**
 * Calculate cost for a room's tiles
 */
function calculateRoomCost(tileCount: number, tileConfig: TileConfig): number {
  // This would use actual pricing data
  // For now, using a simple calculation
  const pricePerTile = 5.0; // Example price
  return tileCount * pricePerTile;
}

/**
 * Calculate savings from shared walls
 */
function calculateSharedWallSavings(multiRoomProject: MultiRoomProject): { totalSavedTiles: number; description: string; } | undefined {
  if (!multiRoomProject.sharedWalls || multiRoomProject.sharedWalls.length === 0) {
    return undefined;
  }

  // Calculate tiles that don't need to be cut due to shared walls
  const totalSavedTiles = multiRoomProject.sharedWalls.reduce((total, sharedWall) => {
    // Estimate tiles saved based on shared wall length
    return total + Math.floor(sharedWall.sharedLength / 30); // Assuming 30cm tiles
  }, 0);

  return {
    totalSavedTiles,
    description: `Shared walls between connected rooms save approximately ${totalSavedTiles} tiles`
  };
}

/**
 * Validate multi-room project structure
 */
export function validateMultiRoomProject(projectData: ProjectData): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (projectData.projectType !== 'multi-room') {
    return { isValid: true, errors: [] }; // Single room projects are always valid
  }

  if (!projectData.multiRoomData) {
    errors.push('Multi-room project missing multiRoomData');
    return { isValid: false, errors };
  }

  const { mainRoom, additionalRooms } = projectData.multiRoomData;

  // Validate main room
  if (!mainRoom) {
    errors.push('Main room is required for multi-room projects');
  } else {
    if (!mainRoom.dimensions || !mainRoom.area) {
      errors.push('Main room must have valid dimensions and area');
    }
  }

  // Validate additional rooms
  if (additionalRooms) {
    additionalRooms.forEach((room, index) => {
      if (!room.dimensions || !room.area) {
        errors.push(`Additional room ${index + 1} must have valid dimensions and area`);
      }
    });
  }

  // Check for duplicate room IDs
  const allRooms = [mainRoom, ...(additionalRooms || [])];
  const roomIds = allRooms.map(room => room.id);
  const uniqueIds = new Set(roomIds);

  if (roomIds.length !== uniqueIds.size) {
    errors.push('Duplicate room IDs found in multi-room project');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Convert single room project to multi-room structure
 */
export function convertToMultiRoomProject(
  projectData: ProjectData,
  roomName?: string
): ProjectData {
  if (projectData.projectType === 'multi-room') {
    return projectData; // Already multi-room
  }

  const roomData: RoomData = {
    id: `room-${Date.now()}`,
    name: roomName || 'Main Room',
    roomType: projectData.roomType || 'living-room',
    dimensions: projectData.dimensions || { width: 0, length: 0 },
    area: projectData.area || 0,
    tileConfig: projectData.tileConfig
  };

  const multiRoomProject: MultiRoomProject = {
    mainRoom: roomData,
    totalArea: roomData.area
  };

  return {
    ...projectData,
    projectType: 'multi-room',
    multiRoomData: multiRoomProject,
    // Keep original dimensions for backward compatibility
    dimensions: roomData.dimensions,
    area: roomData.area,
    tileConfig: roomData.tileConfig
  };
}

/**
 * Add room to multi-room project
 */
export function addRoomToProject(
  projectData: ProjectData,
  newRoom: RoomData
): ProjectData {
  if (projectData.projectType !== 'multi-room' || !projectData.multiRoomData) {
    throw new Error('Project must be multi-room type');
  }

  const updatedAdditionalRooms = [
    ...(projectData.multiRoomData.additionalRooms || []),
    newRoom
  ];

  const updatedMultiRoomData: MultiRoomProject = {
    ...projectData.multiRoomData,
    additionalRooms: updatedAdditionalRooms,
    totalArea: projectData.multiRoomData.totalArea + newRoom.area
  };

  return {
    ...projectData,
    multiRoomData: updatedMultiRoomData
  };
}

/**
 * Get all rooms in a project
 */
export function getAllRooms(projectData: ProjectData): RoomData[] {
  if (projectData.projectType !== 'multi-room' || !projectData.multiRoomData) {
    // Convert single room to room array for consistency
    if (projectData.dimensions && projectData.area) {
      return [{
        id: 'main-room',
        name: 'Main Room',
        roomType: projectData.roomType || 'living-room',
        dimensions: projectData.dimensions,
        area: projectData.area,
        tileConfig: projectData.tileConfig
      }];
    }
    return [];
  }

  const { mainRoom, additionalRooms } = projectData.multiRoomData;
  return [mainRoom, ...(additionalRooms || [])];
}

/**
 * Calculate total project area
 */
export function calculateTotalProjectArea(projectData: ProjectData): number {
  if (projectData.projectType === 'multi-room' && projectData.multiRoomData) {
    return projectData.multiRoomData.totalArea;
  }

  return projectData.area || 0;
}