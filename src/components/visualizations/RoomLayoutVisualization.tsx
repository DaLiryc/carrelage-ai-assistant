/**
 * RoomLayoutVisualization.tsx
 * Component for visualizing the room layout with tiles and cutting calculations from a top-down view.
 */
import React, { ReactElement } from 'react';
import { View, StyleSheet, Text, Platform } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { TileConfig } from '../../types/tileConfig';
import theme from '../../utils/theme';

interface RoomLayoutVisualizationProps {
  roomWidth: number;
  roomLength: number;
  config: TileConfig;
  width: number; // SVG container width
  height: number; // SVG container height
  showCuttingLines?: boolean;
  showDimensions?: boolean;
}

const MIN_CUT_PERCENTAGE = 0.20;

const RoomLayoutVisualization: React.FC<RoomLayoutVisualizationProps> = ({
  roomWidth,
  roomLength,
  config,
  width,
  height,
  showCuttingLines = true,
  showDimensions = true,
}) => {
  // Convert string values to numbers and CM to M for tiles if necessary
  const tileWidthM = parseFloat(config.tileWidth) / 100; // Assume config.tileWidth is in cm
  const tileHeightM = parseFloat(config.tileHeight) / 100; // Assume config.tileHeight is in cm
  const groutWidthM = parseFloat(config.groutWidth) / 1000; // Assume config.groutWidth is in mm

  const roomWidthNum = parseFloat(roomWidth.toString());
  const roomLengthNum = parseFloat(roomLength.toString());

  if (
    isNaN(tileWidthM) || tileWidthM <= 0 ||
    isNaN(tileHeightM) || tileHeightM <= 0 ||
    isNaN(groutWidthM) || groutWidthM < 0 || // Grout can be 0
    isNaN(roomWidthNum) || roomWidthNum <= 0 ||
    isNaN(roomLengthNum) || roomLengthNum <= 0
  ) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.errorText}>Invalid dimensions</Text>
      </View>
    );
  }

  const padding = 20; // SVG Padding
  const availableSvgWidth = width - padding * 2;
  const availableSvgHeight = height - padding * 2;

  const scaleX = availableSvgWidth / roomWidthNum;
  const scaleY = availableSvgHeight / roomLengthNum;
  const scale = Math.min(scaleX, scaleY);

  const scaledRoomWidth = roomWidthNum * scale;
  const scaledRoomLength = roomLengthNum * scale;
  const scaledTileWidth = tileWidthM * scale;
  const scaledTileHeight = tileHeightM * scale;
  const scaledGroutWidth = groutWidthM * scale;

  const roomXOffset = (width - scaledRoomWidth) / 2;
  const roomYOffset = (height - scaledRoomLength) / 2;

  const calculateLayoutForDimension = (
    roomDimScaled: number,
    tileDimScaled: number,
    groutDimScaled: number,
    originalTileDimM: number // Original tile dimension in meters for 20% rule
  ): {
    numTilesVisual: number; // Number of visual tile pieces
    tilePositions: Array<{ offset: number; dimension: number; isCut: boolean; cutDimensionM: number }>;
  } => {
    if (tileDimScaled <= 0) return { numTilesVisual: 0, tilePositions: [] };

    const tilePositions: Array<{ offset: number; dimension: number; isCut: boolean; cutDimensionM: number }> = [];
    const minAllowedCutScaled = MIN_CUT_PERCENTAGE * tileDimScaled;

    // Space available for tiles AND internal grouts (between the two edge grouts)
    const contentSpace = roomDimScaled - 2 * groutDimScaled;

    if (contentSpace < 1e-3) { // No space for anything if content space is negligible
        return { numTilesVisual: 0, tilePositions: [] };
    }
    
    // If contentSpace is less than a full tile, but positive, draw one cut tile
    if (contentSpace < tileDimScaled && contentSpace >= 1e-3) {
        tilePositions.push({
            offset: groutDimScaled,
            dimension: contentSpace,
            isCut: true,
            cutDimensionM: contentSpace / scale,
        });
        return { numTilesVisual: 1, tilePositions };
    }


    // Calculate N: number of tiles that can ideally fit.
    // N tiles and N-1 internal grouts fit in contentSpace.
    // N = floor((contentSpace + groutDimScaled) / (tileDimScaled + groutDimScaled))
    let N_candidate = Math.floor((contentSpace + groutDimScaled) / (tileDimScaled + groutDimScaled));
    if (N_candidate <= 0) N_candidate = 1;


    const calculatePlacement = (num_tiles_to_place: number): { success: boolean, positions: typeof tilePositions, final_N: number } => {
        const currentPositions: typeof tilePositions = [];
        if (num_tiles_to_place <= 0) return { success: false, positions: [], final_N: 0 };

        const spaceForNTilesAndInternalGrouts = num_tiles_to_place * tileDimScaled + (num_tiles_to_place - 1) * groutDimScaled;
        let lastTileFinalDim = tileDimScaled;

        if (num_tiles_to_place === 1) {
            lastTileFinalDim = contentSpace; // Single tile takes all content space
            if (lastTileFinalDim > tileDimScaled) lastTileFinalDim = tileDimScaled; // Cap at full tile
            if (lastTileFinalDim < 0) lastTileFinalDim = 0;
        } else {
             // For multiple tiles, calculate the last tile's size assuming others are full
            const spaceUsedByPrevFullTilesAndGrouts = (num_tiles_to_place - 1) * (tileDimScaled + groutDimScaled);
            lastTileFinalDim = contentSpace - spaceUsedByPrevFullTilesAndGrouts;
            if (lastTileFinalDim < 0) lastTileFinalDim = 0; // Cannot be negative
            // If lastTileFinalDim > tileDimScaled, it means the N_candidate was too low.
            // This situation implies there's more space than N full tiles.
            // The formula for N_candidate should handle this, so lastTileFinalDim should not exceed tileDimScaled.
            // However, as a safeguard:
            if (lastTileFinalDim > tileDimScaled + 1e-3) { // allow small float tolerance
                // This indicates an issue with N_candidate logic or an edge case.
                // It suggests N_candidate might be too small if the last tile is calculated to be larger than a full tile.
                // For now, cap it. A better N_candidate might be needed if this happens often.
                // console.warn("Last tile calculated larger than full tile, capping.", {lastTileFinalDim, tileDimScaled, num_tiles_to_place, contentSpace});
                lastTileFinalDim = tileDimScaled;
            }
        }


        if (num_tiles_to_place > 1 && lastTileFinalDim > 1e-3 && lastTileFinalDim < minAllowedCutScaled) {
            // Attempt adjustment for two cuts
            const totalIdealContentWidth = num_tiles_to_place * tileDimScaled + (num_tiles_to_place - 1) * groutDimScaled;
            const cutRequiredTotal = totalIdealContentWidth - contentSpace;

            if (cutRequiredTotal > 0) { // If N tiles are wider than available content space
                const cutPerSide = cutRequiredTotal / 2.0;
                const firstCutDim = tileDimScaled - cutPerSide;
                const finalCutDim = tileDimScaled - cutPerSide;

                if (firstCutDim >= minAllowedCutScaled && finalCutDim >= minAllowedCutScaled && firstCutDim > 1e-3 && finalCutDim > 1e-3) {
                    let currentOffset = groutDimScaled;
                    for (let i = 0; i < num_tiles_to_place; i++) {
                        const currentDim = (i === 0) ? firstCutDim : (i === num_tiles_to_place - 1) ? finalCutDim : tileDimScaled;
                        currentPositions.push({
                            offset: currentOffset,
                            dimension: currentDim,
                            isCut: Math.abs(currentDim - tileDimScaled) > 1e-3,
                            cutDimensionM: currentDim / scale,
                        });
                        currentOffset += currentDim + groutDimScaled;
                    }
                    return { success: true, positions: currentPositions, final_N: num_tiles_to_place };
                }
            }
             // If adjustment not possible or not needed (cutRequiredTotal <=0), return false to try N_candidate-1
            return { success: false, positions: [], final_N: num_tiles_to_place }; 
        }

        // Standard placement (no adjustment or N=1 or last tile cut is acceptable)
        if (lastTileFinalDim < 1e-3 && num_tiles_to_place === 1 && contentSpace > 1e-3){
            // if the single tile was calculated to be tiny or zero, but there IS content space.
            lastTileFinalDim = contentSpace; // Override to use all content space
        }

        let currentOffset = groutDimScaled;
        for (let i = 0; i < num_tiles_to_place; i++) {
            let currentDim = (i === num_tiles_to_place - 1) ? lastTileFinalDim : tileDimScaled;
            if (currentDim < 1e-3 && i === num_tiles_to_place -1 && num_tiles_to_place > 0) { // If last tile is effectively zero, don't add
                continue;
            }
             if (currentDim < 1e-3 && num_tiles_to_place === 1) { // if the only tile is zero, don't add
                 continue;
             }

            currentPositions.push({
                offset: currentOffset,
                dimension: currentDim,
                isCut: Math.abs(currentDim - tileDimScaled) > 1e-3,
                cutDimensionM: currentDim / scale,
            });
            currentOffset += currentDim + groutDimScaled;
        }
        return { success: true, positions: currentPositions, final_N: num_tiles_to_place };
    };
    
    let result = calculatePlacement(N_candidate);
    if (!result.success && N_candidate > 1) { // If N_candidate with adjustment failed or was not applicable
        // Try with N_candidate - 1 tiles (this will be a standard layout, last tile takes remaining space)
        result = calculatePlacement(N_candidate - 1);
         if (!result.success && N_candidate -1 > 0) { // If N-1 also fails (e.g. becomes 0 tiles)
            // This is an extreme fallback, attempt to place just one tile if N_candidate was >1
            // and N_candidate-1 resulted in 0 or failure.
            // This means contentSpace exists, but calculation for N-1 didn't yield tiles.
             const singleTileAttempt = calculatePlacement(1);
             if(singleTileAttempt.success && singleTileAttempt.positions.length > 0) {
                 result = singleTileAttempt;
             } else { // Absolute fallback: if even 1 tile fails, use the initial small piece if any
                  if (contentSpace < tileDimScaled && contentSpace >= 1e-3) {
                        // This was handled at the start, but as a safeguard
                        tilePositions.push({
                            offset: groutDimScaled,
                            dimension: contentSpace,
                            isCut: true,
                            cutDimensionM: contentSpace / scale,
                        });
                        return { numTilesVisual: 1, tilePositions };
                    }
             }
         }
    }
    
    // If after all attempts, result.positions is empty but contentSpace was positive,
    // it implies a logic flaw or an unhandled edge case.
    // Default to initial single cut tile if nothing else worked but space exists.
    if (result.positions.length === 0 && contentSpace >= 1e-3 && contentSpace < tileDimScaled) {
         tilePositions.push({
            offset: groutDimScaled,
            dimension: contentSpace,
            isCut: true,
            cutDimensionM: contentSpace / scale,
        });
        return { numTilesVisual: 1, tilePositions };
    }


    return { numTilesVisual: result.positions.length, tilePositions: result.positions };
  };

  const widthLayout = calculateLayoutForDimension(scaledRoomWidth, scaledTileWidth, scaledGroutWidth, tileWidthM);
  const lengthLayout = calculateLayoutForDimension(scaledRoomLength, scaledTileHeight, scaledGroutWidth, tileHeightM);

  const renderVisualization = () => {
    const elements: ReactElement[] = [];
    let elementId = 0;
    const addElement = (element: ReactElement) => {
      elements.push(React.cloneElement(element, { key: `vis-elem-${elementId++}` }));
    };

    // Draw room outline (acts as the outermost grout boundary visually if filled with grout color)
    addElement(
      <Rect
        x={roomXOffset}
        y={roomYOffset}
        width={scaledRoomWidth}
        height={scaledRoomLength}
        fill={config.groutColor} 
        stroke={theme.colors.primary} // Optional: border for the room itself
        strokeWidth={1}
      />
    );
    
    // Draw Grout Lines (for clarity, could be optional if room fill is groutColor)
    // Horizontal Grout Lines
    let lastY = roomYOffset;
    addElement(<Rect x={roomXOffset} y={lastY} width={scaledRoomWidth} height={scaledGroutWidth} fill={config.groutColor} />); // First edge grout
    lengthLayout.tilePositions.forEach(tile => {
        lastY = roomYOffset + tile.offset + tile.dimension;
        if (scaledGroutWidth > 1e-3) {
            addElement(<Rect x={roomXOffset} y={lastY} width={scaledRoomWidth} height={scaledGroutWidth} fill={config.groutColor} />);
        }
    });
     // Ensure final edge grout line if not perfectly covered by tile + last internal grout logic
    if ( Math.abs(lastY + scaledGroutWidth - (roomYOffset + scaledRoomLength)) > 1e-2 && scaledRoomLength > 0 && lengthLayout.tilePositions.length > 0) {
       //This condition might be too complex or unnecessary if room rect fill is enough
    }


    // Vertical Grout Lines
    let lastX = roomXOffset;
    addElement(<Rect x={lastX} y={roomYOffset} width={scaledGroutWidth} height={scaledRoomLength} fill={config.groutColor} />); // First edge grout
    widthLayout.tilePositions.forEach(tile => {
        lastX = roomXOffset + tile.offset + tile.dimension;
         if (scaledGroutWidth > 1e-3) {
            addElement(<Rect x={lastX} y={roomYOffset} width={scaledGroutWidth} height={scaledRoomLength} fill={config.groutColor} />);
        }
    });
    if ( Math.abs(lastX + scaledGroutWidth - (roomXOffset + scaledRoomWidth)) > 1e-2 && scaledRoomWidth > 0 && widthLayout.tilePositions.length > 0) {
       // As above
    }


    // Draw Tiles
    lengthLayout.tilePositions.forEach(yTile => {
      widthLayout.tilePositions.forEach(xTile => {
        if (xTile.dimension > 1e-3 && yTile.dimension > 1e-3) {
          addElement(
            <Rect
              x={roomXOffset + xTile.offset}
              y={roomYOffset + yTile.offset}
              width={xTile.dimension}
              height={yTile.dimension}
              fill={config.tileColor}
              // stroke={theme.colors.border} // Optional: thin border for tiles
              // strokeWidth={0.5}
            />
          );

          if (showCuttingLines && (xTile.isCut || yTile.isCut)) {
            let cutText = '';
            const cutWidthCm = parseFloat((xTile.cutDimensionM * 100).toFixed(1));
            const cutHeightCm = parseFloat((yTile.cutDimensionM * 100).toFixed(1));
            const originalWidthCm = parseFloat((tileWidthM * 100).toFixed(1));
            const originalHeightCm = parseFloat((tileHeightM * 100).toFixed(1));

            const widthIsSignificantlyCut = Math.abs(cutWidthCm - originalWidthCm) > 0.1 && xTile.isCut;
            const heightIsSignificantlyCut = Math.abs(cutHeightCm - originalHeightCm) > 0.1 && yTile.isCut;
            
            if (widthIsSignificantlyCut && heightIsSignificantlyCut) {
              cutText = `${cutWidthCm}×${cutHeightCm}cm`;
            } else if (widthIsSignificantlyCut) {
              cutText = `${cutWidthCm}cm W`;
            } else if (heightIsSignificantlyCut) {
              cutText = `${cutHeightCm}cm H`;
            }
            
            if (cutText) {
                 addElement(
                    <SvgText
                        x={roomXOffset + xTile.offset + xTile.dimension / 2}
                        y={roomYOffset + yTile.offset + yTile.dimension / 2}
                        fontSize={Math.min(10, xTile.dimension / 3, yTile.dimension / 3)} // Dynamic font size
                        fill={theme.colors.error}
                        textAnchor="middle"
                        alignmentBaseline="middle"
                        fontWeight="bold"
                    >
                        {cutText}
                    </SvgText>
                );
            }
          }
        }
      });
    });

    if (showDimensions) {
      addElement(
        <SvgText x={roomXOffset + scaledRoomWidth / 2} y={roomYOffset - 10} fontSize={12} fill={theme.colors.text} textAnchor="middle">
          {`${roomWidthNum.toFixed(2)}m`}
        </SvgText>
      );
      addElement(
        <SvgText x={roomXOffset - 10} y={roomYOffset + scaledRoomLength / 2} fontSize={12} fill={theme.colors.text} textAnchor="middle" rotation={-90} originX={roomXOffset -10} originY={roomYOffset + scaledRoomLength/2}>
          {`${roomLengthNum.toFixed(2)}m`}
        </SvgText>
      );
    }
    return elements;
  };

  const WebRoomLayout = () => (
    <div style={{ position: 'relative', width, height, backgroundColor: theme.colors.surface }}>
      <svg width={width} height={height}>
        {renderVisualization()}
      </svg>
    </div>
  );

  const NativeRoomLayout = () => (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{backgroundColor: theme.colors.surface}}>
      {renderVisualization()}
    </Svg>
  );

  return (
    <View style={[styles.container, { width, height }]}>
      {Platform.OS === 'web' ? <WebRoomLayout /> : <NativeRoomLayout />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // backgroundColor: theme.colors.background, // Moved to platform specific
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  errorText: {
    color: theme.colors.error,
    textAlign: 'center',
    padding: 16,
    fontWeight: 'bold',
  },
});

export default RoomLayoutVisualization; 