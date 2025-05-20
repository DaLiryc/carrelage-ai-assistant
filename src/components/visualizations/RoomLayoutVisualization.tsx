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
    originalTileDim: number // For 20% rule, use original tile dimension
  ): {
    numTiles: number;
    isAdjusted: boolean;
    tilePositions: Array<{ offset: number; dimension: number; isCut: boolean; cutDimensionM: number }>;
  } => {
    if (tileDimScaled <= 0) { // Avoid division by zero or infinite loops
        return { numTiles: 0, isAdjusted: false, tilePositions: [] };
    }

    // Number of tiles assuming G-T-G...-T-G pattern
    // (Room - EdgeGrout1) / (Tile + InternalGrout)
    let N = Math.ceil((roomDimScaled - groutDimScaled) / (tileDimScaled + groutDimScaled));
    if (N <= 0) N = 1; // Always try to place at least one tile if room exists

    // Calculate last tile's dimension without adjustment
    // Last tile starts after N-1 full tiles and N grouts (1 edge + N-1 internal)
    const lastTileStartOffset_noAdjust = groutDimScaled + (N - 1) * (tileDimScaled + groutDimScaled);
    // Space available for last tile before the final edge grout
    const spaceForLastTile = roomDimScaled - groutDimScaled - lastTileStartOffset_noAdjust;
    let lastTileDim_noAdjust = Math.max(0, Math.min(tileDimScaled, spaceForLastTile));
    
    // Check if the last tile exists and is too small (and N > 1 for adjustment to make sense)
    const needsAdjustment = N > 1 && lastTileDim_noAdjust > 0 && lastTileDim_noAdjust < MIN_CUT_PERCENTAGE * tileDimScaled;
    
    const tilePositions: Array<{ offset: number; dimension: number; isCut: boolean; cutDimensionM: number }> = [];

    if (needsAdjustment) {
      // Adjust: two cuts, one at start, one at end
      // Total length of N tiles and N-1 internal grouts
      const totalTileMaterialDim = N * tileDimScaled + (N - 1) * groutDimScaled;
      // Space available for this material between the two edge grouts
      const availableSpaceForContent = roomDimScaled - 2 * groutDimScaled;
      const totalCutRequired = totalTileMaterialDim - availableSpaceForContent;

      let firstCutDim = tileDimScaled;
      let lastCutDim = tileDimScaled;
      let middleFullTileDim = tileDimScaled;

      if (totalCutRequired > 0) {
        const cutPerSide = totalCutRequired / 2.0;
        firstCutDim = tileDimScaled - cutPerSide;
        lastCutDim = tileDimScaled - cutPerSide;
      } else { // Content fits or is smaller than available space - this implies N might be too small or calculation error
        // This case should ideally not be hit if N was chosen to cover the space.
        // If N tiles + N-1 internal grouts already fit within Room - 2*Grout, no cuts needed from ideal N tiles.
        // but lastTileDim_noAdjust would have been tileDimScaled.
        // This situation means the "needsAdjustment" was likely triggered by a float precision issue on lastTileDim_noAdjust
        // Forcing it to simple G-T-G if totalCutRequired is not positive during adjustment.
        // Fallback to no adjustment if logic is confusing
        // This indicates that N chosen might have been too large if totalCutRequired is negative for adjustment
        // Re-evaluate N if it leads to negative cuts
         if (firstCutDim <=0 || lastCutDim <=0) { // If cuts are negative, N might be too large
            // Default to non-adjusted layout, or take N-1 tiles
             let currentOffset = groutDimScaled;
            for (let i = 0; i < N; i++) {
                let currentDim = tileDimScaled;
                if (i === N - 1) { // Last tile
                    currentDim = lastTileDim_noAdjust;
                }
                 if (currentDim > 1e-3) { // Avoid tiny float artifacts
                    tilePositions.push({ 
                        offset: currentOffset, 
                        dimension: currentDim, 
                        isCut: Math.abs(currentDim - tileDimScaled) > 1e-3,
                        cutDimensionM: currentDim / scale
                    });
                }
                currentOffset += currentDim + groutDimScaled;
            }
            return { numTiles: N, isAdjusted: false, tilePositions };
         }
      }
      
      // Layout with two cuts
      let currentOffset = groutDimScaled;
      for (let i = 0; i < N; i++) {
        let currentDim;
        if (i === 0) currentDim = firstCutDim;
        else if (i === N - 1) currentDim = lastCutDim;
        else currentDim = middleFullTileDim;

        if (currentDim > 1e-3) { // Threshold to avoid drawing negligible or negative tiles
            tilePositions.push({ 
                offset: currentOffset, 
                dimension: currentDim, 
                isCut: Math.abs(currentDim - tileDimScaled) > 1e-3,
                cutDimensionM: currentDim / scale // Convert scaled cut dim back to meters
            });
        }
        currentOffset += currentDim + groutDimScaled;
      }
      return { numTiles: N, isAdjusted: true, tilePositions };

    } else {
      // No adjustment or N=1
      let currentOffset = groutDimScaled;
      for (let i = 0; i < N; i++) {
        let currentDim = tileDimScaled;
        if (i === N - 1) { // Last tile
          currentDim = lastTileDim_noAdjust;
        }
         if (currentDim > 1e-3) {
            tilePositions.push({ 
                offset: currentOffset, 
                dimension: currentDim, 
                isCut: Math.abs(currentDim - tileDimScaled) > 1e-3 && N > 0, // N>0 check for empty room
                cutDimensionM: currentDim / scale
            });
        }
        currentOffset += currentDim + groutDimScaled;
      }
      return { numTiles: N, isAdjusted: false, tilePositions };
    }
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
    for (let i = 0; i <= lengthLayout.numTiles; i++) {
        let yPos;
        if (i === 0) { // First edge grout
            yPos = roomYOffset;
        } else if (i === lengthLayout.numTiles) { // Last edge grout
            const lastTile = lengthLayout.tilePositions[lengthLayout.numTiles-1];
            if(lastTile) yPos = roomYOffset + lastTile.offset + lastTile.dimension;
            else yPos = roomYOffset + scaledRoomLength - scaledGroutWidth; // Fallback
        } else { // Internal grouts
            const prevTile = lengthLayout.tilePositions[i-1];
             if(prevTile) yPos = roomYOffset + prevTile.offset + prevTile.dimension;
             else continue; // Should not happen
        }
         if(yPos !== undefined && scaledGroutWidth > 1e-3) {
            addElement(
                <Rect
                    x={roomXOffset}
                    y={yPos}
                    width={scaledRoomWidth}
                    height={scaledGroutWidth}
                    fill={config.groutColor}
                />
            );
        }
    }
    // Vertical Grout Lines
     for (let i = 0; i <= widthLayout.numTiles; i++) {
        let xPos;
        if (i === 0) { // First edge grout
            xPos = roomXOffset;
        } else if (i === widthLayout.numTiles) { // Last edge grout
            const lastTile = widthLayout.tilePositions[widthLayout.numTiles-1];
            if(lastTile) xPos = roomXOffset + lastTile.offset + lastTile.dimension;
            else xPos = roomXOffset + scaledRoomWidth - scaledGroutWidth; // Fallback
        } else { // Internal grouts
            const prevTile = widthLayout.tilePositions[i-1];
            if(prevTile) xPos = roomXOffset + prevTile.offset + prevTile.dimension;
            else continue;
        }
         if(xPos !== undefined && scaledGroutWidth > 1e-3) {
            addElement(
                <Rect
                    x={xPos}
                    y={roomYOffset}
                    width={scaledGroutWidth}
                    height={scaledRoomLength}
                    fill={config.groutColor}
                />
            );
        }
    }


    // Draw Tiles
    lengthLayout.tilePositions.forEach(yTile => {
      widthLayout.tilePositions.forEach(xTile => {
        if (xTile.dimension > 1e-3 && yTile.dimension > 1e-3) { // Check if tile has valid dimensions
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

            const widthIsCut = Math.abs(cutWidthCm - originalWidthCm) > 0.1;
            const heightIsCut = Math.abs(cutHeightCm - originalHeightCm) > 0.1;
            
            if (widthIsCut && heightIsCut) {
              cutText = `${cutWidthCm}×${cutHeightCm}cm`;
            } else if (widthIsCut) {
              cutText = `${cutWidthCm}cm W`;
            } else if (heightIsCut) {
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