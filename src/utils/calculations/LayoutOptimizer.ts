import { ProjectData, TileConfig, isRectangularDimensions, isIrregularDimensions } from '../storage/StorageUtils';

/**
 * Represents a single tile in the layout
 */
export interface Tile {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isCut: boolean;
  cutPercentage?: number;
  rotation?: number; // Rotation angle in degrees
  cutEdges?: string[]; // Which edges need to be cut: 'top', 'right', 'bottom', 'left'
}

/**
 * Result of the layout calculation
 */
export interface LayoutResult {
  tiles: Tile[];
  totalTiles: number;
  wholeTiles: number;
  cutTiles: number;
  wastagePercentage: number;
  tilesAcrossWidth?: number;
  tilesAcrossLength?: number;
  pattern: string;
}

/**
 * Options for layout optimization
 */
export interface OptimizationOptions {
  startPosition: 'center' | 'corner';
  prioritizeFullTiles: boolean;
  minimizeCuts: boolean;
  allowRotation: boolean;
  offsetPercentage?: number; // Offset for brick pattern (0-50%)
}

/**
 * Memoization cache for expensive calculations
 */
const memoizationCache = {
  isPointInPolygon: new Map<string, boolean>(),
  isEdgeInPolygon: new Map<string, boolean>(),
};

/**
 * Clear the memoization cache
 */
export function clearLayoutOptimizerCache(): void {
  memoizationCache.isPointInPolygon.clear();
  memoizationCache.isEdgeInPolygon.clear();
}

/**
 * Calculate the optimal tile layout for a project
 * @param project The project data
 * @param options Optimization options
 * @returns Layout calculation result
 */
export function calculateOptimalLayout(
  project: ProjectData,
  options: OptimizationOptions = {
    startPosition: 'center',
    prioritizeFullTiles: true,
    minimizeCuts: true,
    allowRotation: false,
    offsetPercentage: 50 // Default 50% offset for brick pattern
  }
): LayoutResult {
  if (!project.tileConfig) {
    throw new Error('Tile configuration is required for layout calculation');
  }

  // Extract tile configuration
  const { width: tileWidth, length: tileLength, pattern, groutWidth } = project.tileConfig;

  // Calculate layout based on room type and pattern
  if (isRectangularDimensions(project.dimensions)) {
    if (pattern === 'herringbone') {
      return calculateHerringboneLayout(
        project.dimensions.width,
        project.dimensions.length,
        tileWidth,
        tileLength,
        groutWidth,
        options
      );
    } else {
      return calculateRectangularLayout(
        project.dimensions.width,
        project.dimensions.length,
        tileWidth,
        tileLength,
        groutWidth,
        pattern,
        options
      );
    }
  } else if (isIrregularDimensions(project.dimensions)) {
    if (pattern === 'herringbone') {
      return calculateIrregularHerringboneLayout(
        project.dimensions.points,
        project.dimensions.area,
        tileWidth,
        tileLength,
        groutWidth,
        options
      );
    } else {
      return calculateIrregularLayout(
        project.dimensions.points,
        project.dimensions.area,
        tileWidth,
        tileLength,
        groutWidth,
        pattern,
        options
      );
    }
  } else {
    throw new Error('Unsupported room type');
  }
}

/**
 * Calculate the optimal tile layout for a rectangular room
 */
function calculateRectangularLayout(
  roomWidth: number,
  roomLength: number,
  tileWidth: number,
  tileLength: number,
  groutWidth: number,
  pattern: string,
  options: OptimizationOptions
): LayoutResult {
  // Calculate effective dimensions including grout
  const effectiveTileWidth = tileWidth + groutWidth;
  const effectiveTileLength = tileLength + groutWidth;

  // Calculate number of tiles needed in each direction
  let tilesAcrossWidth = Math.ceil(roomWidth / effectiveTileWidth);
  let tilesAcrossLength = Math.ceil(roomLength / effectiveTileLength);

  // Adjust starting position if needed
  let startOffsetX = 0;
  let startOffsetY = 0;

  if (options.startPosition === 'center') {
    // Calculate the total width/length of all tiles
    const totalTileWidth = tilesAcrossWidth * effectiveTileWidth - groutWidth;
    const totalTileLength = tilesAcrossLength * effectiveTileLength - groutWidth;
    
    // Calculate the offset to center the tiles
    startOffsetX = (roomWidth - totalTileWidth) / 2;
    startOffsetY = (roomLength - totalTileLength) / 2;
  }

  // Generate tiles
  const tiles: Tile[] = [];
  let wholeTiles = 0;
  let cutTiles = 0;

  for (let row = 0; row < tilesAcrossLength; row++) {
    for (let col = 0; col < tilesAcrossWidth; col++) {
      // Calculate position based on pattern
      let x = startOffsetX + col * effectiveTileWidth;
      let y = startOffsetY + row * effectiveTileLength;
      
      // Adjust for brick pattern
      if (pattern === 'brick' && row % 2 === 1) {
        const offset = effectiveTileWidth * (options.offsetPercentage || 50) / 100;
        x += offset;
      }

      // Check if this tile needs to be cut
      const rightEdge = x + tileWidth;
      const bottomEdge = y + tileLength;
      const isCut = rightEdge > roomWidth || bottomEdge > roomLength || x < 0 || y < 0;
      
      // Calculate cut percentage and edges if needed
      let cutPercentage = 0;
      let cutEdges: string[] = [];
      
      if (isCut) {
        const widthOverhang = Math.max(0, rightEdge - roomWidth);
        const lengthOverhang = Math.max(0, bottomEdge - roomLength);
        const leftOverhang = Math.max(0, -x);
        const topOverhang = Math.max(0, -y);
        
        // Determine which edges need to be cut
        if (leftOverhang > 0) cutEdges.push('left');
        if (topOverhang > 0) cutEdges.push('top');
        if (widthOverhang > 0) cutEdges.push('right');
        if (lengthOverhang > 0) cutEdges.push('bottom');
        
        // Calculate visible dimensions
        const visibleWidth = Math.min(tileWidth - leftOverhang - widthOverhang, tileWidth);
        const visibleLength = Math.min(tileLength - topOverhang - lengthOverhang, tileLength);
        
        const originalArea = tileWidth * tileLength;
        const visibleArea = visibleWidth * visibleLength;
        
        cutPercentage = ((originalArea - visibleArea) / originalArea) * 100;
        cutTiles++;
      } else {
        wholeTiles++;
      }

      // Skip tiles that are completely outside the room
      if (x >= roomWidth || y >= roomLength || x + tileWidth <= 0 || y + tileLength <= 0) {
        continue;
      }

      // Add tile to the layout
      tiles.push({
        id: `tile-${row}-${col}`,
        x: Math.max(0, x),
        y: Math.max(0, y),
        width: Math.min(tileWidth, roomWidth - Math.max(0, x)),
        height: Math.min(tileLength, roomLength - Math.max(0, y)),
        isCut,
        cutPercentage: isCut ? cutPercentage : undefined,
        cutEdges: isCut ? cutEdges : undefined
      });
    }
  }

  // Calculate wastage percentage
  const totalTiles = wholeTiles + cutTiles;
  const idealTileArea = tileWidth * tileLength;
  const totalIdealArea = totalTiles * idealTileArea;
  
  const actualArea = tiles.reduce((sum, tile) => sum + (tile.width * tile.height), 0);
  const wastagePercentage = ((totalIdealArea - actualArea) / totalIdealArea) * 100;

  return {
    tiles,
    totalTiles,
    wholeTiles,
    cutTiles,
    wastagePercentage,
    tilesAcrossWidth,
    tilesAcrossLength,
    pattern
  };
}

/**
 * Calculate the optimal tile layout for a herringbone pattern in a rectangular room
 */
function calculateHerringboneLayout(
  roomWidth: number,
  roomLength: number,
  tileWidth: number,
  tileLength: number,
  groutWidth: number,
  options: OptimizationOptions
): LayoutResult {
  // For herringbone pattern, we need to calculate the size of the repeating unit
  // A herringbone unit consists of two tiles arranged in an L shape
  
  // Calculate the dimensions of the repeating unit (including grout)
  // For a standard herringbone pattern, each unit is tileWidth + tileLength wide and tall
  const unitWidth = tileWidth + tileLength + groutWidth;
  const unitHeight = tileWidth + tileLength + groutWidth;
  
  // Calculate number of units needed in each direction
  // Add extra units to ensure coverage of the entire room
  const unitsAcrossWidth = Math.ceil(roomWidth / unitWidth) + 1;
  const unitsAcrossLength = Math.ceil(roomLength / unitHeight) + 1;
  
  // Adjust starting position if needed
  let startOffsetX = 0;
  let startOffsetY = 0;
  
  if (options.startPosition === 'center') {
    // Calculate the total width/length of all units
    const totalWidth = unitsAcrossWidth * unitWidth;
    const totalHeight = unitsAcrossLength * unitHeight;
    
    // Calculate the offset to center the pattern
    startOffsetX = (roomWidth - totalWidth) / 2;
    startOffsetY = (roomLength - totalHeight) / 2;
  }
  
  // Generate tiles
  const tiles: Tile[] = [];
  let wholeTiles = 0;
  let cutTiles = 0;
  
  // Create the herringbone pattern
  // We start from -1 to ensure we cover the edges properly
  for (let row = -1; row < unitsAcrossLength; row++) {
    for (let col = -1; col < unitsAcrossWidth; col++) {
      // Calculate the base position for this unit
      const baseX = startOffsetX + col * unitWidth;
      const baseY = startOffsetY + row * unitHeight;
      
      // Create the two tiles for this unit (L shape)
      // First tile (horizontal)
      const horizontalTile = createHerringboneTile(
        baseX,
        baseY + tileWidth,
        tileLength,
        tileWidth,
        90, // Rotated 90 degrees
        roomWidth,
        roomLength,
        `h-${row}-${col}`
      );
      
      if (horizontalTile) {
        tiles.push(horizontalTile);
        if (horizontalTile.isCut) {
          cutTiles++;
        } else {
          wholeTiles++;
        }
      }
      
      // Second tile (vertical)
      const verticalTile = createHerringboneTile(
        baseX + tileWidth,
        baseY,
        tileLength,
        tileWidth,
        0, // No rotation
        roomWidth,
        roomLength,
        `v-${row}-${col}`
      );
      
      if (verticalTile) {
        tiles.push(verticalTile);
        if (verticalTile.isCut) {
          cutTiles++;
        } else {
          wholeTiles++;
        }
      }
    }
  }
  
  // Calculate wastage percentage
  const totalTiles = wholeTiles + cutTiles;
  const idealTileArea = tileWidth * tileLength;
  const totalIdealArea = totalTiles * idealTileArea;
  
  const actualArea = tiles.reduce((sum, tile) => sum + (tile.width * tile.height), 0);
  const wastagePercentage = ((totalIdealArea - actualArea) / totalIdealArea) * 100;
  
  return {
    tiles,
    totalTiles,
    wholeTiles,
    cutTiles,
    wastagePercentage,
    pattern: 'herringbone'
  };
}

/**
 * Helper function to create a tile for the herringbone pattern
 */
function createHerringboneTile(
  x: number,
  y: number,
  width: number,
  height: number,
  rotation: number,
  roomWidth: number,
  roomLength: number,
  id: string
): Tile | null {
  // Check if this tile is completely outside the room boundaries
  const isOutsideRoom = x >= roomWidth || y >= roomLength || x + width <= 0 || y + height <= 0;
  
  if (isOutsideRoom) {
    return null; // Skip tiles completely outside the room
  }
  
  // Check if this tile needs to be cut
  const rightEdge = x + width;
  const bottomEdge = y + height;
  const isCut = rightEdge > roomWidth || bottomEdge > roomLength || x < 0 || y < 0;
  
  // Calculate cut percentage and edges if needed
  let cutPercentage = 0;
  let cutEdges: string[] = [];
  
  if (isCut) {
    // Determine which edges need to be cut
    if (x < 0) cutEdges.push('left');
    if (y < 0) cutEdges.push('top');
    if (rightEdge > roomWidth) cutEdges.push('right');
    if (bottomEdge > roomLength) cutEdges.push('bottom');
    
    // Calculate the visible portion of the tile
    const visibleWidth = Math.min(width, roomWidth - Math.max(0, x));
    const visibleHeight = Math.min(height, roomLength - Math.max(0, y));
    
    const originalArea = width * height;
    const visibleArea = visibleWidth * visibleHeight;
    
    cutPercentage = ((originalArea - visibleArea) / originalArea) * 100;
  }
  
  // Create and return the tile
  return {
    id,
    x: Math.max(0, x),
    y: Math.max(0, y),
    width: Math.min(width, roomWidth - Math.max(0, x)),
    height: Math.min(height, roomLength - Math.max(0, y)),
    isCut,
    cutPercentage: isCut ? cutPercentage : undefined,
    rotation,
    cutEdges: isCut ? cutEdges : undefined
  };
}

/**
 * Calculate the optimal tile layout for an irregular room
 */
function calculateIrregularLayout(
  points: { x: number; y: number }[],
  area: number,
  tileWidth: number,
  tileLength: number,
  groutWidth: number,
  pattern: string,
  options: OptimizationOptions
): LayoutResult {
  // Find the bounding box of the irregular shape
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  
  for (const point of points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  
  const boundingWidth = maxX - minX;
  const boundingLength = maxY - minY;
  
  // Calculate a rectangular layout for the bounding box
  const rectangularLayout = calculateRectangularLayout(
    boundingWidth,
    boundingLength,
    tileWidth,
    tileLength,
    groutWidth,
    pattern,
    options
  );
  
  // Adjust points to be relative to the bounding box
  const adjustedPoints = points.map(point => ({
    x: point.x - minX,
    y: point.y - minY
  }));
  
  // Filter out tiles that are outside the irregular shape
  const filteredTiles = rectangularLayout.tiles.filter(tile => {
    // Check if the center of the tile is inside the polygon
    const centerX = tile.x + tile.width / 2;
    const centerY = tile.y + tile.height / 2;
    return isPointInPolygon(centerX, centerY, adjustedPoints);
  });
  
  // Mark tiles at the edge of the polygon as cut tiles
  const processedTiles = filteredTiles.map(tile => {
    // If the tile is already marked as cut, leave it as is
    if (tile.isCut) return tile;
    
    // Check if any of the corners are outside the polygon
    const corners = [
      { x: tile.x, y: tile.y },
      { x: tile.x + tile.width, y: tile.y },
      { x: tile.x, y: tile.y + tile.height },
      { x: tile.x + tile.width, y: tile.y + tile.height }
    ];
    
    const cornersInside = corners.map(corner => 
      isPointInPolygon(corner.x, corner.y, adjustedPoints)
    );
    
    // If any corner is outside, this is a cut tile
    const isCut = !cornersInside.every(inside => inside);
    
    if (isCut) {
      // Determine which edges need to be cut
      const cutEdges: string[] = [];
      
      // Top edge
      if (!isEdgeInPolygon(
        { x: tile.x, y: tile.y },
        { x: tile.x + tile.width, y: tile.y },
        adjustedPoints
      )) {
        cutEdges.push('top');
      }
      
      // Right edge
      if (!isEdgeInPolygon(
        { x: tile.x + tile.width, y: tile.y },
        { x: tile.x + tile.width, y: tile.y + tile.height },
        adjustedPoints
      )) {
        cutEdges.push('right');
      }
      
      // Bottom edge
      if (!isEdgeInPolygon(
        { x: tile.x, y: tile.y + tile.height },
        { x: tile.x + tile.width, y: tile.y + tile.height },
        adjustedPoints
      )) {
        cutEdges.push('bottom');
      }
      
      // Left edge
      if (!isEdgeInPolygon(
        { x: tile.x, y: tile.y },
        { x: tile.x, y: tile.y + tile.height },
        adjustedPoints
      )) {
        cutEdges.push('left');
      }
      
      // Calculate approximate cut percentage based on the number of cut edges
      const cutPercentage = cutEdges.length * 25; // Simple approximation
      
      return {
        ...tile,
        isCut,
        cutEdges,
        cutPercentage
      };
    }
    
    return tile;
  });
  
  // Recalculate statistics
  const wholeTiles = processedTiles.filter(tile => !tile.isCut).length;
  const cutTiles = processedTiles.filter(tile => tile.isCut).length;
  const totalTiles = wholeTiles + cutTiles;
  
  // Calculate wastage percentage
  const idealTileArea = tileWidth * tileLength;
  const totalIdealArea = totalTiles * idealTileArea;
  
  const actualArea = processedTiles.reduce((sum, tile) => sum + (tile.width * tile.height), 0);
  const wastagePercentage = ((totalIdealArea - actualArea) / totalIdealArea) * 100;
  
  return {
    tiles: processedTiles,
    totalTiles,
    wholeTiles,
    cutTiles,
    wastagePercentage,
    pattern
  };
}

/**
 * Calculate the optimal tile layout for a herringbone pattern in an irregular room
 */
function calculateIrregularHerringboneLayout(
  points: { x: number; y: number }[],
  area: number,
  tileWidth: number,
  tileLength: number,
  groutWidth: number,
  options: OptimizationOptions
): LayoutResult {
  // Find the bounding box of the irregular shape
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  
  for (const point of points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  
  const boundingWidth = maxX - minX;
  const boundingLength = maxY - minY;
  
  // Calculate a herringbone layout for the bounding box
  const herringboneLayout = calculateHerringboneLayout(
    boundingWidth,
    boundingLength,
    tileWidth,
    tileLength,
    groutWidth,
    options
  );
  
  // Adjust points to be relative to the bounding box
  const adjustedPoints = points.map(point => ({
    x: point.x - minX,
    y: point.y - minY
  }));
  
  // Filter out tiles that are outside the irregular shape
  const filteredTiles = herringboneLayout.tiles.filter(tile => {
    // Check if the center of the tile is inside the polygon
    const centerX = tile.x + tile.width / 2;
    const centerY = tile.y + tile.height / 2;
    return isPointInPolygon(centerX, centerY, adjustedPoints);
  });
  
  // Mark tiles at the edge of the polygon as cut tiles
  const processedTiles = filteredTiles.map(tile => {
    // If the tile is already marked as cut, leave it as is
    if (tile.isCut) return tile;
    
    // Check if any of the corners are outside the polygon
    const corners = [
      { x: tile.x, y: tile.y },
      { x: tile.x + tile.width, y: tile.y },
      { x: tile.x, y: tile.y + tile.height },
      { x: tile.x + tile.width, y: tile.y + tile.height }
    ];
    
    const cornersInside = corners.map(corner => 
      isPointInPolygon(corner.x, corner.y, adjustedPoints)
    );
    
    // If any corner is outside, this is a cut tile
    const isCut = !cornersInside.every(inside => inside);
    
    if (isCut) {
      // Determine which edges need to be cut
      const cutEdges: string[] = [];
      
      // Top edge
      if (!isEdgeInPolygon(
        { x: tile.x, y: tile.y },
        { x: tile.x + tile.width, y: tile.y },
        adjustedPoints
      )) {
        cutEdges.push('top');
      }
      
      // Right edge
      if (!isEdgeInPolygon(
        { x: tile.x + tile.width, y: tile.y },
        { x: tile.x + tile.width, y: tile.y + tile.height },
        adjustedPoints
      )) {
        cutEdges.push('right');
      }
      
      // Bottom edge
      if (!isEdgeInPolygon(
        { x: tile.x, y: tile.y + tile.height },
        { x: tile.x + tile.width, y: tile.y + tile.height },
        adjustedPoints
      )) {
        cutEdges.push('bottom');
      }
      
      // Left edge
      if (!isEdgeInPolygon(
        { x: tile.x, y: tile.y },
        { x: tile.x, y: tile.y + tile.height },
        adjustedPoints
      )) {
        cutEdges.push('left');
      }
      
      // Calculate approximate cut percentage based on the number of cut edges
      const cutPercentage = cutEdges.length * 25; // Simple approximation
      
      return {
        ...tile,
        isCut,
        cutEdges,
        cutPercentage
      };
    }
    
    return tile;
  });
  
  // Recalculate statistics
  const wholeTiles = processedTiles.filter(tile => !tile.isCut).length;
  const cutTiles = processedTiles.filter(tile => tile.isCut).length;
  const totalTiles = wholeTiles + cutTiles;
  
  // Calculate wastage percentage
  const idealTileArea = tileWidth * tileLength;
  const totalIdealArea = totalTiles * idealTileArea;
  
  const actualArea = processedTiles.reduce((sum, tile) => sum + (tile.width * tile.height), 0);
  const wastagePercentage = ((totalIdealArea - actualArea) / totalIdealArea) * 100;
  
  return {
    tiles: processedTiles,
    totalTiles,
    wholeTiles,
    cutTiles,
    wastagePercentage,
    pattern: 'herringbone'
  };
}

/**
 * Check if a point is inside a polygon using the ray casting algorithm
 * @param x X coordinate of the point
 * @param y Y coordinate of the point
 * @param polygon Array of points defining the polygon vertices
 * @returns True if the point is inside the polygon, false otherwise
 */
function isPointInPolygon(x: number, y: number, polygon: { x: number; y: number }[]): boolean {
  // Generate a cache key
  const cacheKey = `${x},${y},${polygon.map(p => `${p.x},${p.y}`).join('|')}`;
  
  // Check if the result is already in the cache
  if (memoizationCache.isPointInPolygon.has(cacheKey)) {
    return memoizationCache.isPointInPolygon.get(cacheKey)!;
  }
  
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const intersect = ((polygon[i].y > y) !== (polygon[j].y > y))
      && (x < (polygon[j].x - polygon[i].x) * (y - polygon[i].y) / (polygon[j].y - polygon[i].y) + polygon[i].x);
    if (intersect) inside = !inside;
  }
  
  // Cache the result
  memoizationCache.isPointInPolygon.set(cacheKey, inside);
  return inside;
}

/**
 * Check if an edge is entirely within a polygon
 * @param start Start point of the edge
 * @param end End point of the edge
 * @param polygon Array of points defining the polygon vertices
 * @returns True if the edge is entirely within the polygon, false otherwise
 */
function isEdgeInPolygon(
  start: { x: number; y: number },
  end: { x: number; y: number },
  polygon: { x: number; y: number }[]
): boolean {
  // Generate a cache key
  const cacheKey = `${start.x},${start.y},${end.x},${end.y},${polygon.map(p => `${p.x},${p.y}`).join('|')}`;
  
  // Check if the result is already in the cache
  if (memoizationCache.isEdgeInPolygon.has(cacheKey)) {
    return memoizationCache.isEdgeInPolygon.get(cacheKey)!;
  }
  
  // Check if both endpoints are inside the polygon
  const startInside = isPointInPolygon(start.x, start.y, polygon);
  const endInside = isPointInPolygon(end.x, end.y, polygon);
  
  // Edge is considered inside if both endpoints are inside
  // This is a simplification - more accurate would check for intersections with polygon edges
  const result = startInside && endInside;
  
  // Cache the result
  memoizationCache.isEdgeInPolygon.set(cacheKey, result);
  return result;
} 