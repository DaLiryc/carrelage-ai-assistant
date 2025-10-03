/**
 * CuttingGuideGenerator.ts
 * Utility for generating real cutting guide instructions based on tile layout
 */

import { ProjectData, RoomDimensions } from '../../types/project';
import { TileConfig } from '../../types/tileConfig';

export interface CutInstruction {
  id: string;
  tileNumber: number;
  position: {
    row: number;
    col: number;
  };
  originalSize: {
    width: number;
    height: number;
  };
  cutSize: {
    width: number;
    height: number;
  };
  cutType: 'straight' | 'diagonal' | 'l-shape' | 'none';
  cutLines: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
  }[];
  instructions: string[];
}

export interface CuttingGuideData {
  totalTiles: number;
  wholeTiles: number;
  cutTiles: number;
  instructions: CutInstruction[];
  summary: {
    totalCuts: number;
    straightCuts: number;
    diagonalCuts: number;
    complexCuts: number;
  };
}

/**
 * Generate cutting guide data based on project layout
 */
export function generateCuttingGuide(projectData: ProjectData): CuttingGuideData {
  const { dimensions, tileConfig } = projectData;

  if (!dimensions || !tileConfig) {
    throw new Error('Project data is incomplete');
  }

  // Calculate layout parameters
  const roomWidth = getDimensionValue(dimensions, 'width');
  const roomLength = getDimensionValue(dimensions, 'length');
  const tileWidth = tileConfig.tileWidth;
  const tileHeight = tileConfig.tileHeight;
  const groutWidth = tileConfig.groutWidth;

  // Calculate number of tiles needed
  const tilesAcrossWidth = Math.ceil(roomWidth / tileWidth);
  const tilesAcrossLength = Math.ceil(roomLength / tileHeight);

  const totalTiles = tilesAcrossWidth * tilesAcrossLength;
  let wholeTiles = 0;
  let cutTiles = 0;

  const instructions: CutInstruction[] = [];
  let tileNumber = 1;

  // Generate cut instructions for each tile position
  for (let row = 0; row < tilesAcrossLength; row++) {
    for (let col = 0; col < tilesAcrossWidth; col++) {
      const tileX = col * tileWidth;
      const tileY = row * tileHeight;

      // Check if tile needs cutting
      const needsCutting = tileX + tileWidth > roomWidth || tileY + tileHeight > roomLength;

      if (needsCutting) {
        cutTiles++;
        const cutInstruction = generateCutInstruction(
          tileNumber,
          row,
          col,
          tileWidth,
          tileHeight,
          roomWidth,
          roomLength,
          tileX,
          tileY
        );
        instructions.push(cutInstruction);
      } else {
        wholeTiles++;
      }

      tileNumber++;
    }
  }

  // Calculate summary statistics
  const totalCuts = instructions.length;
  const straightCuts = instructions.filter(inst => inst.cutType === 'straight').length;
  const diagonalCuts = instructions.filter(inst => inst.cutType === 'diagonal').length;
  const complexCuts = instructions.filter(inst => inst.cutType === 'l-shape').length;

  return {
    totalTiles,
    wholeTiles,
    cutTiles,
    instructions,
    summary: {
      totalCuts,
      straightCuts,
      diagonalCuts,
      complexCuts
    }
  };
}

/**
 * Generate specific cut instruction for a tile
 */
function generateCutInstruction(
  tileNumber: number,
  row: number,
  col: number,
  tileWidth: number,
  tileHeight: number,
  roomWidth: number,
  roomLength: number,
  tileX: number,
  tileY: number
): CutInstruction {
  const cutLines: { fromX: number; fromY: number; toX: number; toY: number; }[] = [];

  // Calculate actual cut dimensions
  const actualWidth = Math.min(tileWidth, roomWidth - tileX);
  const actualHeight = Math.min(tileHeight, roomLength - tileY);

  let cutType: 'straight' | 'diagonal' | 'l-shape' | 'none' = 'none';
  const instructions: string[] = [];

  // Determine cut type based on which edges need cutting
  const cutRight = tileX + tileWidth > roomWidth;
  const cutBottom = tileY + tileHeight > roomLength;

  if (cutRight && cutBottom) {
    // Corner cut - needs diagonal cut
    cutType = 'diagonal';
    cutLines.push({
      fromX: 0,
      fromY: actualHeight,
      toX: actualWidth,
      toY: 0
    });
    instructions.push(
      'Make a diagonal cut from bottom-left to top-right corner',
      'Use a tile cutter for straight diagonal cuts',
      'Smooth edges with sandpaper after cutting'
    );
  } else if (cutRight) {
    // Right edge cut - needs vertical cut
    cutType = 'straight';
    cutLines.push({
      fromX: actualWidth,
      fromY: 0,
      toX: actualWidth,
      toY: actualHeight
    });
    instructions.push(
      'Make a straight vertical cut along the right edge',
      'Measure and mark the cut line carefully',
      'Use a tile cutter for straight cuts'
    );
  } else if (cutBottom) {
    // Bottom edge cut - needs horizontal cut
    cutType = 'straight';
    cutLines.push({
      fromX: 0,
      fromY: actualHeight,
      toX: actualWidth,
      toY: actualHeight
    });
    instructions.push(
      'Make a straight horizontal cut along the bottom edge',
      'Measure and mark the cut line carefully',
      'Use a tile cutter for straight cuts'
    );
  }

  return {
    id: `tile-${tileNumber}`,
    tileNumber,
    position: { row, col },
    originalSize: { width: tileWidth, height: tileHeight },
    cutSize: { width: actualWidth, height: actualHeight },
    cutType,
    cutLines,
    instructions
  };
}

/**
 * Get dimension value from RoomDimensions object
 */
function getDimensionValue(dimensions: RoomDimensions, key: 'width' | 'length' | 'area'): number {
  if (key === 'area' && 'area' in dimensions) {
    const area = dimensions.area;
    return typeof area === 'string' ? parseFloat(area) : Number(area);
  }

  if (key === 'width' && 'width' in dimensions) {
    const width = dimensions.width;
    return typeof width === 'string' ? parseFloat(width) : Number(width);
  }

  if (key === 'length' && 'length' in dimensions) {
    const length = dimensions.length;
    return typeof length === 'string' ? parseFloat(length) : Number(length);
  }

  throw new Error(`Dimension ${key} not found in dimensions object`);
}

/**
 * Get tile visualization data for rendering
 */
export function getTileVisualizationData(projectData: ProjectData) {
  const cuttingGuide = generateCuttingGuide(projectData);

  return {
    cuttingGuide,
    tiles: cuttingGuide.instructions.map(instruction => ({
      id: instruction.id,
      position: instruction.position,
      size: instruction.cutSize,
      cutType: instruction.cutType,
      cutLines: instruction.cutLines,
      isCutTile: true
    }))
  };
}