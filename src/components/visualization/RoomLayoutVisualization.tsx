/**
 * RoomLayoutVisualization.tsx
 * 
 * This component provides a top-down visualization of the room layout with tiles
 * and cutting patterns. It shows how tiles will be arranged in the room and
 * highlights which tiles need to be cut.
 */

import React, { useRef, useEffect, ReactElement } from 'react';
import { View, StyleSheet, Text, Platform, ScrollView } from 'react-native';
import Svg, { Rect, Line } from 'react-native-svg';
import { TileConfig } from '../../types/tileConfig';

interface RoomLayoutVisualizationProps {
  config: TileConfig;
  roomWidth: number;
  roomLength: number;
  width: number; // Container width
  height: number; // Container height
}

const RoomLayoutVisualization: React.FC<RoomLayoutVisualizationProps> = ({
  config,
  roomWidth,
  roomLength,
  width,
  height
}) => {
  // Convert all dimensions to numbers
  const roomWidthNum = parseFloat(roomWidth.toString());
  const roomLengthNum = parseFloat(roomLength.toString());
  const tileWidthNum = parseFloat(config.tileWidth);
  const tileHeightNum = parseFloat(config.tileHeight);
  const groutWidthNum = parseFloat(config.groutWidth);

  // Calculate scale factor to fit the visualization in the container
  const scaleFactor = Math.min(
    width / roomWidthNum,
    height / roomLengthNum
  ) * 0.9; // 0.9 to add some margin

  // Scaled dimensions
  const scaledRoomWidth = roomWidthNum * scaleFactor;
  const scaledRoomLength = roomLengthNum * scaleFactor;
  const scaledTileWidth = tileWidthNum * scaleFactor;
  const scaledTileHeight = tileHeightNum * scaleFactor;
  const scaledGroutWidth = groutWidthNum * scaleFactor;

  // Calculate the number of tiles needed
  const tilesAcrossWidth = Math.ceil(roomWidthNum / tileWidthNum);
  const tilesAcrossLength = Math.ceil(roomLengthNum / tileHeightNum);

  // Function to determine if a tile needs to be cut
  const isCutTile = (row: number, col: number) => {
    const tileRight = (col + 1) * tileWidthNum;
    const tileBottom = (row + 1) * tileHeightNum;
    
    return tileRight > roomWidthNum || tileBottom > roomLengthNum;
  };

  // Native SVG implementation
  const renderSvgVisualization = () => {
    // If any dimension is invalid, render a message
    if (isNaN(roomWidthNum) || isNaN(roomLengthNum) || 
        isNaN(tileWidthNum) || isNaN(tileHeightNum) || isNaN(groutWidthNum)) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Invalid dimensions</Text>
        </View>
      );
    }

    // Generate tiles
    const renderTiles = () => {
      const tiles: ReactElement[] = [];
      let tileId = 0;
      
      for (let row = 0; row < tilesAcrossLength; row++) {
        for (let col = 0; col < tilesAcrossWidth; col++) {
          // Calculate tile position
          const x = col * (scaledTileWidth + scaledGroutWidth);
          const y = row * (scaledTileHeight + scaledGroutWidth);
          
          // Determine if this tile needs to be cut
          const needsCut = isCutTile(row, col);
          
          // Calculate actual width and height (for edge tiles)
          let actualWidth = scaledTileWidth;
          let actualHeight = scaledTileHeight;
          
          if (needsCut) {
            // If the tile extends beyond the room width
            if ((col + 1) * tileWidthNum > roomWidthNum) {
              actualWidth = (roomWidthNum - col * tileWidthNum) * scaleFactor;
            }
            
            // If the tile extends beyond the room length
            if ((row + 1) * tileHeightNum > roomLengthNum) {
              actualHeight = (roomLengthNum - row * tileHeightNum) * scaleFactor;
            }
          }
          
          // Only draw the tile if it's at least partially within the room
          if (actualWidth > 0 && actualHeight > 0) {
            tiles.push(
              <Rect
                key={`tile-${tileId++}`}
                x={x}
                y={y}
                width={actualWidth}
                height={actualHeight}
                fill={needsCut ? '#f8d7da' : config.tileColor || '#cccccc'}
                stroke={needsCut ? '#dc3545' : config.groutColor || '#666666'}
                strokeWidth={scaledGroutWidth}
              />
            );
            
            // Add cut lines for tiles that need to be cut
            if (needsCut) {
              if ((col + 1) * tileWidthNum > roomWidthNum && (row + 1) * tileHeightNum > roomLengthNum) {
                // Corner cut - diagonal line
                tiles.push(
                  <Line
                    key={`cut-${tileId}-diagonal`}
                    x1={x}
                    y1={y}
                    x2={x + actualWidth}
                    y2={y + actualHeight}
                    stroke="#dc3545"
                    strokeWidth={1}
                    strokeDasharray="5,5"
                  />
                );
              } else if ((col + 1) * tileWidthNum > roomWidthNum) {
                // Vertical cut
                tiles.push(
                  <Line
                    key={`cut-${tileId}-vertical`}
                    x1={x + actualWidth}
                    y1={y}
                    x2={x + actualWidth}
                    y2={y + actualHeight}
                    stroke="#dc3545"
                    strokeWidth={1}
                    strokeDasharray="5,5"
                  />
                );
              } else if ((row + 1) * tileHeightNum > roomLengthNum) {
                // Horizontal cut
                tiles.push(
                  <Line
                    key={`cut-${tileId}-horizontal`}
                    x1={x}
                    y1={y + actualHeight}
                    x2={x + actualWidth}
                    y2={y + actualHeight}
                    stroke="#dc3545"
                    strokeWidth={1}
                    strokeDasharray="5,5"
                  />
                );
              }
            }
          }
        }
      }
      
      return tiles;
    };
    
    return (
      <ScrollView horizontal={true} style={styles.scrollContainer}>
        <ScrollView style={styles.scrollContainer}>
          <Svg width={scaledRoomWidth} height={scaledRoomLength} viewBox={`0 0 ${scaledRoomWidth} ${scaledRoomLength}`}>
            <Rect 
              x="0" 
              y="0" 
              width={scaledRoomWidth} 
              height={scaledRoomLength} 
              fill={config.groutColor || '#666666'} 
            />
            {renderTiles()}
          </Svg>
        </ScrollView>
      </ScrollView>
    );
  };

  // Web canvas implementation
  const WebCanvasVisualization = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    
    useEffect(() => {
      if (!canvasRef.current) return;
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Clear canvas
      ctx.clearRect(0, 0, scaledRoomWidth, scaledRoomLength);
      
      // Draw room background (grout color)
      ctx.fillStyle = config.groutColor || '#666666';
      ctx.fillRect(0, 0, scaledRoomWidth, scaledRoomLength);
      
      // Draw tiles
      for (let row = 0; row < tilesAcrossLength; row++) {
        for (let col = 0; col < tilesAcrossWidth; col++) {
          // Calculate tile position
          const x = col * (scaledTileWidth + scaledGroutWidth);
          const y = row * (scaledTileHeight + scaledGroutWidth);
          
          // Determine if this tile needs to be cut
          const needsCut = isCutTile(row, col);
          
          // Calculate actual width and height (for edge tiles)
          let actualWidth = scaledTileWidth;
          let actualHeight = scaledTileHeight;
          
          if (needsCut) {
            // If the tile extends beyond the room width
            if ((col + 1) * tileWidthNum > roomWidthNum) {
              actualWidth = (roomWidthNum - col * tileWidthNum) * scaleFactor;
            }
            
            // If the tile extends beyond the room length
            if ((row + 1) * tileHeightNum > roomLengthNum) {
              actualHeight = (roomLengthNum - row * tileHeightNum) * scaleFactor;
            }
          }
          
          // Only draw the tile if it's at least partially within the room
          if (actualWidth > 0 && actualHeight > 0) {
            // Set fill color based on whether the tile needs to be cut
            ctx.fillStyle = needsCut ? '#f8d7da' : config.tileColor || '#cccccc';
            ctx.fillRect(x, y, actualWidth, actualHeight);
            
            // Draw border
            ctx.strokeStyle = needsCut ? '#dc3545' : config.groutColor || '#666666';
            ctx.lineWidth = scaledGroutWidth;
            ctx.strokeRect(x, y, actualWidth, actualHeight);
            
            // Add cut lines for tiles that need to be cut
            if (needsCut) {
              ctx.strokeStyle = '#dc3545';
              ctx.lineWidth = 1;
              ctx.setLineDash([5, 5]); // Dashed line
              
              if ((col + 1) * tileWidthNum > roomWidthNum && (row + 1) * tileHeightNum > roomLengthNum) {
                // Corner cut - diagonal line
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + actualWidth, y + actualHeight);
                ctx.stroke();
              } else if ((col + 1) * tileWidthNum > roomWidthNum) {
                // Vertical cut
                ctx.beginPath();
                ctx.moveTo(x + actualWidth, y);
                ctx.lineTo(x + actualWidth, y + actualHeight);
                ctx.stroke();
              } else if ((row + 1) * tileHeightNum > roomLengthNum) {
                // Horizontal cut
                ctx.beginPath();
                ctx.moveTo(x, y + actualHeight);
                ctx.lineTo(x + actualWidth, y + actualHeight);
                ctx.stroke();
              }
              
              ctx.setLineDash([]); // Reset to solid line
            }
          }
        }
      }
    }, [scaledRoomWidth, scaledRoomLength, scaledTileWidth, scaledTileHeight, scaledGroutWidth]);
    
    return (
      <div style={{ width: '100%', height: '100%', overflow: 'auto' }}>
        <canvas
          ref={canvasRef}
          width={scaledRoomWidth}
          height={scaledRoomLength}
          style={{ width: scaledRoomWidth, height: scaledRoomLength }}
        />
      </div>
    );
  };

  // If any dimension is invalid, show error message
  if (isNaN(roomWidthNum) || isNaN(roomLengthNum) || 
      isNaN(tileWidthNum) || isNaN(tileHeightNum) || isNaN(groutWidthNum)) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Invalid dimensions</Text>
      </View>
    );
  }

  // Stats about the layout
  const renderStats = () => {
    // Count full and cut tiles
    let fullTiles = 0;
    let cutTiles = 0;
    
    for (let row = 0; row < tilesAcrossLength; row++) {
      for (let col = 0; col < tilesAcrossWidth; col++) {
        if (isCutTile(row, col)) {
          cutTiles++;
        } else {
          fullTiles++;
        }
      }
    }
    
    return (
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Layout Summary</Text>
        <Text style={styles.statsText}>Room size: {roomWidthNum} x {roomLengthNum} units</Text>
        <Text style={styles.statsText}>Tile size: {tileWidthNum} x {tileHeightNum} units</Text>
        <Text style={styles.statsText}>Grout width: {groutWidthNum} units</Text>
        <Text style={styles.statsText}>Total tiles: {fullTiles + cutTiles}</Text>
        <Text style={styles.statsText}>Full tiles: {fullTiles}</Text>
        <Text style={styles.statsText}>Cut tiles: {cutTiles}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderStats()}
      <View style={[styles.visualizationContainer, { width, height }]}>
        {Platform.OS === 'web' 
          ? <WebCanvasVisualization />
          : renderSvgVisualization()
        }
      </View>
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: config.tileColor || '#cccccc' }]} />
          <Text style={styles.legendText}>Full tile</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#f8d7da' }]} />
          <Text style={styles.legendText}>Cut tile</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scrollContainer: {
    flex: 1,
  },
  visualizationContainer: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    overflow: 'hidden',
    marginVertical: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8d7da',
    borderRadius: 8,
    padding: 16,
  },
  errorText: {
    color: '#721c24',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#343a40',
  },
  statsText: {
    fontSize: 14,
    marginBottom: 4,
    color: '#495057',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#666666',
  },
  legendText: {
    fontSize: 14,
    color: '#495057',
  },
});

export default RoomLayoutVisualization; 