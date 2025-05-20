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
  width: number;
  height: number;
  showCuttingLines?: boolean;
  showDimensions?: boolean;
}

const RoomLayoutVisualization: React.FC<RoomLayoutVisualizationProps> = ({
  roomWidth,
  roomLength,
  config,
  width,
  height,
  showCuttingLines = true,
  showDimensions = true,
}) => {
  // Convert string values to numbers
  const tileWidthNum = parseFloat(config.tileWidth);
  const tileHeightNum = parseFloat(config.tileHeight);
  const groutWidthNum = parseFloat(config.groutWidth);
  const roomWidthNum = parseFloat(roomWidth.toString());
  const roomLengthNum = parseFloat(roomLength.toString());
  
  // If any dimension is invalid, don't render
  if (
    isNaN(tileWidthNum) || 
    isNaN(tileHeightNum) || 
    isNaN(groutWidthNum) ||
    isNaN(roomWidthNum) ||
    isNaN(roomLengthNum)
  ) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.errorText}>Invalid dimensions</Text>
      </View>
    );
  }

  // Padding for the visualization
  const padding = 20;
  
  // Calculate the scale factor to fit the room in the available space
  const scaleX = (width - padding * 2) / roomWidthNum;
  const scaleY = (height - padding * 2) / roomLengthNum;
  const scale = Math.min(scaleX, scaleY);
  
  // Calculate the scaled room dimensions
  const scaledRoomWidth = roomWidthNum * scale;
  const scaledRoomLength = roomLengthNum * scale;
  
  // Calculate the scaled tile dimensions
  const scaledTileWidth = tileWidthNum * scale / 100; // Convert cm to scale
  const scaledTileHeight = tileHeightNum * scale / 100; // Convert cm to scale
  const scaledGroutWidth = groutWidthNum * scale / 1000; // Convert mm to scale
  
  // Calculate the number of tiles needed in each direction
  const tilesAcrossWidth = Math.ceil((roomWidthNum - groutWidthNum / 1000) / (tileWidthNum / 100 + groutWidthNum / 1000));
  const tilesAcrossLength = Math.ceil((roomLengthNum - groutWidthNum / 1000) / (tileHeightNum / 100 + groutWidthNum / 1000));
  
  // Calculate the position of the room in the view (center it)
  const roomX = (width - scaledRoomWidth) / 2;
  const roomY = (height - scaledRoomLength) / 2;
  
  // Generate the tiles and cutting lines
  const renderVisualization = () => {
    const elements: ReactElement[] = [];
    let elementId = 0;
    
    // Helper function to add an element
    const addElement = (element: ReactElement) => {
      elements.push(React.cloneElement(element, { key: `vis-elem-${elementId++}` }));
    };
    
    // Draw the room outline
    addElement(
      <Rect
        x={roomX}
        y={roomY}
        width={scaledRoomWidth}
        height={scaledRoomLength}
        fill={theme.colors.surface}
        stroke={theme.colors.primary}
        strokeWidth={2}
      />
    );
    
    // Draw the room grout background
    addElement(
      <Rect
        x={roomX}
        y={roomY}
        width={scaledRoomWidth}
        height={scaledRoomLength}
        fill={config.groutColor}
        stroke={theme.colors.primary}
        strokeWidth={2}
      />
    );
    
    // Draw the tiles as smaller rectangles inset by half the grout width
    switch (config.pattern) {
      case 'grid':
        for (let y = 0; y < tilesAcrossLength; y++) {
          for (let x = 0; x < tilesAcrossWidth; x++) {
            const tileX = roomX + x * (scaledTileWidth + scaledGroutWidth);
            const tileY = roomY + y * (scaledTileHeight + scaledGroutWidth);
            const isCutOnRight = tileX + scaledTileWidth > roomX + scaledRoomWidth;
            const isCutOnBottom = tileY + scaledTileHeight > roomY + scaledRoomLength;
            const actualWidth = isCutOnRight
              ? roomX + scaledRoomWidth - tileX
              : scaledTileWidth;
            const actualHeight = isCutOnBottom
              ? roomY + scaledRoomLength - tileY
              : scaledTileHeight;
            const inset = scaledGroutWidth / 2;
            const tileRectX = tileX + inset;
            const tileRectY = tileY + inset;
            const tileRectWidth = Math.max(0, actualWidth - scaledGroutWidth);
            const tileRectHeight = Math.max(0, actualHeight - scaledGroutWidth);
            if (tileRectWidth > 0 && tileRectHeight > 0 && tileRectX < roomX + scaledRoomWidth && tileRectY < roomY + scaledRoomLength) {
              addElement(
                <Rect
                  x={tileRectX}
                  y={tileRectY}
                  width={tileRectWidth}
                  height={tileRectHeight}
                  fill={config.tileColor}
                />
              );
            }
          }
        }
        break;
      case 'brick':
        for (let y = 0; y < tilesAcrossLength; y++) {
          const rowOffset = (y % 2) * (scaledTileWidth / 2);
          for (let x = -0.5; x < tilesAcrossWidth + 0.5; x++) {
            const tileX = roomX + x * (scaledTileWidth + scaledGroutWidth) + rowOffset;
            const tileY = roomY + y * (scaledTileHeight + scaledGroutWidth);
            const isCutOnRight = tileX + scaledTileWidth > roomX + scaledRoomWidth;
            const isCutOnBottom = tileY + scaledTileHeight > roomY + scaledRoomLength;
            const actualWidth = isCutOnRight
              ? roomX + scaledRoomWidth - tileX
              : scaledTileWidth;
            const actualHeight = isCutOnBottom
              ? roomY + scaledRoomLength - tileY
              : scaledTileHeight;
            const inset = scaledGroutWidth / 2;
            const tileRectX = tileX + inset;
            const tileRectY = tileY + inset;
            const tileRectWidth = Math.max(0, actualWidth - scaledGroutWidth);
            const tileRectHeight = Math.max(0, actualHeight - scaledGroutWidth);
            if (tileRectWidth > 0 && tileRectHeight > 0 && tileRectX < roomX + scaledRoomWidth && tileRectY < roomY + scaledRoomLength) {
              addElement(
                <Rect
                  x={tileRectX}
                  y={tileRectY}
                  width={tileRectWidth}
                  height={tileRectHeight}
                  fill={config.tileColor}
                />
              );
            }
          }
        }
        break;
      default:
        // Fallback to grid logic for any other pattern
        for (let y = 0; y < tilesAcrossLength; y++) {
          for (let x = 0; x < tilesAcrossWidth; x++) {
            const tileX = roomX + x * (scaledTileWidth + scaledGroutWidth);
            const tileY = roomY + y * (scaledTileHeight + scaledGroutWidth);
            const isCutOnRight = tileX + scaledTileWidth > roomX + scaledRoomWidth;
            const isCutOnBottom = tileY + scaledTileHeight > roomY + scaledRoomLength;
            const actualWidth = isCutOnRight
              ? roomX + scaledRoomWidth - tileX
              : scaledTileWidth;
            const actualHeight = isCutOnBottom
              ? roomY + scaledRoomLength - tileY
              : scaledTileHeight;
            const inset = scaledGroutWidth / 2;
            const tileRectX = tileX + inset;
            const tileRectY = tileY + inset;
            const tileRectWidth = Math.max(0, actualWidth - scaledGroutWidth);
            const tileRectHeight = Math.max(0, actualHeight - scaledGroutWidth);
            if (tileRectWidth > 0 && tileRectHeight > 0 && tileRectX < roomX + scaledRoomWidth && tileRectY < roomY + scaledRoomLength) {
              addElement(
                <Rect
                  x={tileRectX}
                  y={tileRectY}
                  width={tileRectWidth}
                  height={tileRectHeight}
                  fill={config.tileColor}
                />
              );
            }
          }
        }
        break;
    }
    
    // Add dimensions if needed
    if (showDimensions) {
      // Width dimension
      addElement(
        <SvgText
          x={roomX + scaledRoomWidth / 2}
          y={roomY - 10}
          fontSize={12}
          fill={theme.colors.text}
          textAnchor="middle"
        >
          {`${roomWidthNum.toFixed(2)}m`}
        </SvgText>
      );
      
      // Length dimension
      addElement(
        <SvgText
          x={roomX - 10}
          y={roomY + scaledRoomLength / 2}
          fontSize={12}
          fill={theme.colors.text}
          textAnchor="middle"
          rotate={-90}
          origin={`${roomX - 10}, ${roomY + scaledRoomLength / 2}`}
        >
          {`${roomLengthNum.toFixed(2)}m`}
        </SvgText>
      );
      
      // Tile count dimension
      addElement(
        <SvgText
          x={roomX + scaledRoomWidth / 2}
          y={roomY + scaledRoomLength + 20}
          fontSize={12}
          fill={theme.colors.text}
          textAnchor="middle"
        >
          {`Tiles: ${tilesAcrossWidth} × ${tilesAcrossLength}`}
        </SvgText>
      );
    }
    
    return elements;
  };

  // Web implementation fallback if SVG Text rotation not well supported
  const WebRoomLayout = () => (
    <div style={{ position: 'relative', width, height }}>
      <svg width={width} height={height}>
        {renderVisualization()}
      </svg>
    </div>
  );

  // Native implementation
  const NativeRoomLayout = () => (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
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
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    overflow: 'hidden',
  },
  errorText: {
    color: theme.colors.error,
    textAlign: 'center',
    padding: 16,
  },
});

export default RoomLayoutVisualization; 