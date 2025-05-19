/**
 * TilePreview.tsx
 * Component for rendering a preview of tile patterns in the Tile Cutting Guide app.
 * Supports multiple patterns including grid, brick, herringbone, diagonal, and basketweave.
 * Includes comprehensive accessibility support for screen readers, keyboard navigation, and visual accessibility.
 */
import React, { ReactElement, useRef, useEffect } from 'react';
import { View, Platform, AccessibilityInfo, findNodeHandle, AccessibilityActionEvent } from 'react-native';
import Svg, { Rect, G } from 'react-native-svg';
import { TilePattern } from '../../types/tileConfig';

interface TilePreviewProps {
  config: {
    pattern: TilePattern;
    tileColor: string;
    groutColor: string;
    tileWidth: string;
    tileHeight: string;
    groutWidth: string;
  };
  width: number;
  height: number;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  onAccessibilityAction?: (event: AccessibilityActionEvent) => void;
}

const TilePreview: React.FC<TilePreviewProps> = ({ 
  config, 
  width, 
  height,
  accessibilityLabel = 'Tile pattern preview',
  accessibilityHint = 'Shows how your selected tile pattern will look',
  onAccessibilityAction
}) => {
  const containerRef = useRef<View>(null);
  const { pattern, tileColor, groutColor, tileWidth, tileHeight, groutWidth } = config;

  // Convert string values to numbers
  const tileWidthNum = parseFloat(tileWidth);
  const tileHeightNum = parseFloat(tileHeight);
  const groutWidthNum = parseFloat(groutWidth);

  // Generate accessibility description
  const getAccessibilityDescription = () => {
    const patternDescriptions = {
      grid: 'Grid pattern with aligned tiles',
      brick: 'Brick pattern with offset rows',
      herringbone: 'Herringbone pattern with V-shaped arrangement',
      diagonal: 'Diagonal pattern rotated 45 degrees',
      basketweave: 'Basketweave pattern with interwoven tiles'
    };

    return `${patternDescriptions[pattern]}. Tile size: ${tileWidth} by ${tileHeight} units. Grout width: ${groutWidth} units.`;
  };

  // Announce pattern changes to screen readers
  useEffect(() => {
    if (Platform.OS !== 'web') {
      AccessibilityInfo.announceForAccessibility(
        `Pattern changed to ${pattern}. ${getAccessibilityDescription()}`
      );
    }
  }, [pattern, tileWidth, tileHeight, groutWidth]);

  // Native SVG implementation for mobile platforms
  const renderNative = () => {
    // If any dimension is invalid, render a basic colored rectangle
    if (isNaN(tileWidthNum) || isNaN(tileHeightNum) || isNaN(groutWidthNum)) {
      return (
        <Svg 
          width={width} 
          height={height}
          accessible={true}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          testID="tile-preview"
        >
          <G>
            <Rect x="0" y="0" width={width} height={height} fill={tileColor || '#cccccc'} />
          </G>
        </Svg>
      );
    }

    // Set scale factor to fit the container
    const scaleFactor = Math.min(
      width / (tileWidthNum * 10),
      height / (tileHeightNum * 10)
    );

    // Scaled dimensions
    const scaledTileWidth = tileWidthNum * scaleFactor;
    const scaledTileHeight = tileHeightNum * scaleFactor;
    const scaledGroutWidth = groutWidthNum * scaleFactor;

    // Generate tiles based on pattern
    const renderTiles = () => {
      const tiles: ReactElement[] = [];
      let tileId = 0;

      // Helper function to add a tile with accessibility attributes
      const addTile = (x: number, y: number, w: number, h: number, rotation = 0) => {
        tiles.push(
          <G 
            key={`tile-${tileId++}`} 
            rotation={rotation} 
            origin={`${x + w/2}, ${y + h/2}`}
            accessible={true}
            accessibilityLabel={`Tile ${tileId}`}
            accessibilityHint={`Position: ${Math.round(x)}, ${Math.round(y)}. Size: ${Math.round(w)} by ${Math.round(h)} units`}
          >
            <Rect
              x={x}
              y={y}
              width={w}
              height={h}
              fill={tileColor}
              stroke={groutColor}
              strokeWidth={scaledGroutWidth}
            />
          </G>
        );
      };
      
      // Calculate number of tiles that can fit
      const tilesPerRow = Math.ceil(width / (scaledTileWidth + scaledGroutWidth));
      const tilesPerColumn = Math.ceil(height / (scaledTileHeight + scaledGroutWidth));
      
      switch (pattern) {
        case 'grid':
          // Simple grid pattern
          for (let y = scaledGroutWidth; y < height; y += scaledTileHeight + scaledGroutWidth) {
            for (let x = scaledGroutWidth; x < width; x += scaledTileWidth + scaledGroutWidth) {
              addTile(x, y, scaledTileWidth, scaledTileHeight);
            }
          }
          break;
          
        case 'brick':
          // Brick pattern with offset rows
          for (let y = scaledGroutWidth; y < height; y += scaledTileHeight + scaledGroutWidth) {
            const isOffsetRow = Math.floor(y / (scaledTileHeight + scaledGroutWidth)) % 2 === 1;
            const xOffset = isOffsetRow ? (scaledTileWidth + scaledGroutWidth) / 2 : 0;
            
            for (let x = scaledGroutWidth - xOffset; x < width; x += scaledTileWidth + scaledGroutWidth) {
              addTile(x, y, scaledTileWidth, scaledTileHeight);
            }
          }
          break;
          
        case 'herringbone':
          // Herringbone pattern (V-shaped)
          const unitWidth = scaledTileWidth + scaledTileHeight;
          const unitHeight = scaledTileWidth + scaledTileHeight;
          
          for (let y = -unitHeight; y < height; y += unitHeight) {
            for (let x = -unitWidth; x < width; x += unitWidth) {
              // Horizontal tile
              addTile(
                x + scaledTileHeight,
                y + scaledTileWidth,
                scaledTileWidth,
                scaledTileHeight,
                90
              );
              
              // Vertical tile
              addTile(
                x + scaledTileWidth,
                y,
                scaledTileWidth,
                scaledTileHeight
              );
            }
          }
          break;
          
        case 'diagonal':
          // Diagonal pattern (45-degree rotation)
          const diagonalOffset = (scaledTileWidth + scaledTileHeight) / 2;
          
          for (let y = -scaledTileHeight; y < height; y += scaledTileHeight + scaledGroutWidth) {
            for (let x = -scaledTileWidth; x < width; x += scaledTileWidth + scaledGroutWidth) {
              addTile(
                x + diagonalOffset,
                y + diagonalOffset,
                scaledTileWidth,
                scaledTileHeight,
                45
              );
            }
          }
          break;
          
        case 'basketweave':
          // Basketweave pattern (interwoven)
          const weaveUnitWidth = scaledTileWidth * 2 + scaledGroutWidth;
          const weaveUnitHeight = scaledTileHeight * 2 + scaledGroutWidth;
          
          for (let y = scaledGroutWidth; y < height; y += weaveUnitHeight) {
            for (let x = scaledGroutWidth; x < width; x += weaveUnitWidth) {
              // First pair of tiles
              addTile(x, y, scaledTileWidth, scaledTileHeight);
              addTile(x + scaledTileWidth + scaledGroutWidth, y, scaledTileWidth, scaledTileHeight);
              
              // Second pair of tiles (offset)
              addTile(x, y + scaledTileHeight + scaledGroutWidth, scaledTileWidth, scaledTileHeight);
              addTile(x + scaledTileWidth + scaledGroutWidth, y + scaledTileHeight + scaledGroutWidth, scaledTileWidth, scaledTileHeight);
            }
          }
          break;
      }
      
      return tiles;
    };

    return (
      <Svg 
        width={width} 
        height={height}
        accessible={true}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        testID="tile-preview"
        onAccessibilityAction={onAccessibilityAction}
      >
        <G>
          {renderTiles()}
        </G>
      </Svg>
    );
  };

  return (
    <View 
      ref={containerRef}
      style={{ width, height }}
      accessible={true}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityActions={[
        { name: 'activate', label: 'Activate' },
        { name: 'longpress', label: 'Long press' }
      ]}
      onAccessibilityAction={onAccessibilityAction}
      testID="tile-preview"
    >
      {renderNative()}
    </View>
  );
};

export default TilePreview; 