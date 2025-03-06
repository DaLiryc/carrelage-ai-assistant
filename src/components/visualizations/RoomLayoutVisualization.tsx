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
  const tilesAcrossWidth = Math.ceil(roomWidthNum / (tileWidthNum / 100 + groutWidthNum / 1000));
  const tilesAcrossLength = Math.ceil(roomLengthNum / (tileHeightNum / 100 + groutWidthNum / 1000));
  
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
    
    // Calculate actual tile coverage with grout
    const tileWithGroutWidth = scaledTileWidth + scaledGroutWidth;
    const tileWithGroutHeight = scaledTileHeight + scaledGroutWidth;
    
    // Draw the tiles based on pattern
    switch (config.pattern) {
      case 'grid':
        for (let y = 0; y < tilesAcrossLength; y++) {
          for (let x = 0; x < tilesAcrossWidth; x++) {
            const tileX = roomX + x * tileWithGroutWidth;
            const tileY = roomY + y * tileWithGroutHeight;
            
            // Check if this tile needs to be cut (goes beyond room boundaries)
            const isCutOnRight = tileX + scaledTileWidth > roomX + scaledRoomWidth;
            const isCutOnBottom = tileY + scaledTileHeight > roomY + scaledRoomLength;
            
            // Calculate actual width and height of the tile (might be cut)
            const actualWidth = isCutOnRight 
              ? roomX + scaledRoomWidth - tileX 
              : scaledTileWidth;
            const actualHeight = isCutOnBottom 
              ? roomY + scaledRoomLength - tileY 
              : scaledTileHeight;
            
            // Only draw tiles that would be visible within the room
            if (tileX < roomX + scaledRoomWidth && tileY < roomY + scaledRoomLength) {
              addElement(
                <Rect
                  x={tileX}
                  y={tileY}
                  width={actualWidth}
                  height={actualHeight}
                  fill={config.tileColor}
                  stroke={isCutOnRight || isCutOnBottom ? theme.colors.error : config.groutColor}
                  strokeWidth={isCutOnRight || isCutOnBottom ? 1.5 : scaledGroutWidth}
                  strokeDasharray={isCutOnRight || isCutOnBottom ? '3,3' : ''}
                />
              );
              
              // Add cutting lines if needed and showCuttingLines is enabled
              if (showCuttingLines) {
                if (isCutOnRight) {
                  addElement(
                    <Line
                      x1={roomX + scaledRoomWidth}
                      y1={tileY}
                      x2={roomX + scaledRoomWidth}
                      y2={tileY + actualHeight}
                      stroke={theme.colors.error}
                      strokeWidth={2}
                    />
                  );
                }
                
                if (isCutOnBottom) {
                  addElement(
                    <Line
                      x1={tileX}
                      y1={roomY + scaledRoomLength}
                      x2={tileX + actualWidth}
                      y2={roomY + scaledRoomLength}
                      stroke={theme.colors.error}
                      strokeWidth={2}
                    />
                  );
                }
              }
            }
          }
        }
        break;
        
      case 'brick':
        for (let y = 0; y < tilesAcrossLength; y++) {
          // Apply offset for brick pattern on alternate rows
          const rowOffset = (y % 2) * (scaledTileWidth / 2);
          
          for (let x = -0.5; x < tilesAcrossWidth + 0.5; x++) {
            const tileX = roomX + x * tileWithGroutWidth + rowOffset;
            const tileY = roomY + y * tileWithGroutHeight;
            
            // Check if this tile would be visible in the room
            if (tileX + scaledTileWidth > roomX && 
                tileX < roomX + scaledRoomWidth && 
                tileY + scaledTileHeight > roomY && 
                tileY < roomY + scaledRoomLength) {
              
              // Calculate if and how the tile is cut
              const isCutOnLeft = tileX < roomX;
              const isCutOnRight = tileX + scaledTileWidth > roomX + scaledRoomWidth;
              const isCutOnTop = tileY < roomY;
              const isCutOnBottom = tileY + scaledTileHeight > roomY + scaledRoomLength;
              
              // Calculate actual position and dimensions of visible part of tile
              const visibleX = Math.max(tileX, roomX);
              const visibleY = Math.max(tileY, roomY);
              const visibleWidth = Math.min(tileX + scaledTileWidth, roomX + scaledRoomWidth) - visibleX;
              const visibleHeight = Math.min(tileY + scaledTileHeight, roomY + scaledRoomLength) - visibleY;
              
              // Draw the visible part of the tile
              addElement(
                <Rect
                  x={visibleX}
                  y={visibleY}
                  width={visibleWidth}
                  height={visibleHeight}
                  fill={config.tileColor}
                  stroke={(isCutOnLeft || isCutOnRight || isCutOnTop || isCutOnBottom) ? 
                    theme.colors.error : config.groutColor}
                  strokeWidth={(isCutOnLeft || isCutOnRight || isCutOnTop || isCutOnBottom) ? 
                    1.5 : scaledGroutWidth}
                  strokeDasharray={(isCutOnLeft || isCutOnRight || isCutOnTop || isCutOnBottom) ? 
                    '3,3' : ''}
                />
              );
              
              // Add cutting lines if needed and showCuttingLines is enabled
              if (showCuttingLines) {
                if (isCutOnLeft && tileY + scaledTileHeight > roomY && tileY < roomY + scaledRoomLength) {
                  addElement(
                    <Line
                      x1={roomX}
                      y1={Math.max(tileY, roomY)}
                      x2={roomX}
                      y2={Math.min(tileY + scaledTileHeight, roomY + scaledRoomLength)}
                      stroke={theme.colors.error}
                      strokeWidth={2}
                    />
                  );
                }
                
                if (isCutOnRight && tileY + scaledTileHeight > roomY && tileY < roomY + scaledRoomLength) {
                  addElement(
                    <Line
                      x1={roomX + scaledRoomWidth}
                      y1={Math.max(tileY, roomY)}
                      x2={roomX + scaledRoomWidth}
                      y2={Math.min(tileY + scaledTileHeight, roomY + scaledRoomLength)}
                      stroke={theme.colors.error}
                      strokeWidth={2}
                    />
                  );
                }
                
                if (isCutOnTop && tileX + scaledTileWidth > roomX && tileX < roomX + scaledRoomWidth) {
                  addElement(
                    <Line
                      x1={Math.max(tileX, roomX)}
                      y1={roomY}
                      x2={Math.min(tileX + scaledTileWidth, roomX + scaledRoomWidth)}
                      y2={roomY}
                      stroke={theme.colors.error}
                      strokeWidth={2}
                    />
                  );
                }
                
                if (isCutOnBottom && tileX + scaledTileWidth > roomX && tileX < roomX + scaledRoomWidth) {
                  addElement(
                    <Line
                      x1={Math.max(tileX, roomX)}
                      y1={roomY + scaledRoomLength}
                      x2={Math.min(tileX + scaledTileWidth, roomX + scaledRoomWidth)}
                      y2={roomY + scaledRoomLength}
                      stroke={theme.colors.error}
                      strokeWidth={2}
                    />
                  );
                }
              }
            }
          }
        }
        break;
        
      // Additional patterns can be implemented similarly
      // This is a simplified version for now focusing on grid and brick
      default:
        // Default to grid if pattern not implemented
        for (let y = 0; y < tilesAcrossLength; y++) {
          for (let x = 0; x < tilesAcrossWidth; x++) {
            const tileX = roomX + x * tileWithGroutWidth;
            const tileY = roomY + y * tileWithGroutHeight;
            
            // Check if this tile needs to be cut
            const isCutOnRight = tileX + scaledTileWidth > roomX + scaledRoomWidth;
            const isCutOnBottom = tileY + scaledTileHeight > roomY + scaledRoomLength;
            
            // Calculate actual dimensions
            const actualWidth = isCutOnRight 
              ? roomX + scaledRoomWidth - tileX 
              : scaledTileWidth;
            const actualHeight = isCutOnBottom 
              ? roomY + scaledRoomLength - tileY 
              : scaledTileHeight;
            
            // Only draw tiles that would be visible
            if (tileX < roomX + scaledRoomWidth && tileY < roomY + scaledRoomLength) {
              addElement(
                <Rect
                  x={tileX}
                  y={tileY}
                  width={actualWidth}
                  height={actualHeight}
                  fill={config.tileColor}
                  stroke={isCutOnRight || isCutOnBottom ? theme.colors.error : config.groutColor}
                  strokeWidth={isCutOnRight || isCutOnBottom ? 1.5 : scaledGroutWidth}
                  strokeDasharray={isCutOnRight || isCutOnBottom ? '3,3' : ''}
                />
              );
            }
          }
        }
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