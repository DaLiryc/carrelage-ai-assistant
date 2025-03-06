import React, { useRef, useEffect, ReactElement } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
// Only import SVG components for native platforms
import Svg, { Rect } from 'react-native-svg';
import { TileConfig } from '../../types/tileConfig';

interface TilePreviewProps {
  config: TileConfig;
  width: number;
  height: number;
}

const TilePreview: React.FC<TilePreviewProps> = ({ config, width, height }) => {
  // Native SVG implementation for mobile platforms only
  const renderNative = () => {
    const { pattern, tileColor, groutColor, tileWidth, tileHeight, groutWidth } = config;
    
    // Convert string values to numbers
    const tileWidthNum = parseFloat(tileWidth);
    const tileHeightNum = parseFloat(tileHeight);
    const groutWidthNum = parseFloat(groutWidth);
    
    // If any dimension is invalid, render a basic colored rectangle
    if (isNaN(tileWidthNum) || isNaN(tileHeightNum) || isNaN(groutWidthNum)) {
      return (
        <Svg width={width} height={height}>
          <Rect x="0" y="0" width={width} height={height} fill={tileColor || '#cccccc'} />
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
      
      // Helper function to add a tile
      const addTile = (x: number, y: number, w: number, h: number) => {
        tiles.push(
          <Rect
            key={`tile-${tileId++}`}
            x={x}
            y={y}
            width={w}
            height={h}
            fill={tileColor}
          />
        );
      };
      
      // Only implement the grid pattern for simplicity
      // You can add more patterns later
      for (let y = scaledGroutWidth; y < height; y += scaledTileHeight + scaledGroutWidth) {
        for (let x = scaledGroutWidth; x < width; x += scaledTileWidth + scaledGroutWidth) {
          addTile(x, y, scaledTileWidth, scaledTileHeight);
        }
      }
      
      return tiles;
    };
    
    return (
      <Svg width={width} height={height}>
        <Rect x="0" y="0" width={width} height={height} fill={groutColor || '#666666'} />
        {renderTiles()}
      </Svg>
    );
  };

  // Web implementation using HTML/CSS rather than SVG
  const renderWebGrid = () => {
    const { tileColor, groutColor, tileWidth, tileHeight, groutWidth } = config;
    
    // Convert string values to numbers with defaults if invalid
    const tileWidthNum = parseFloat(tileWidth) || 30;
    const tileHeightNum = parseFloat(tileHeight) || 30;
    const groutWidthNum = parseFloat(groutWidth) || 3;
    
    // Calculate how many tiles will fit in the container
    const tilesPerRow = Math.floor(width / (tileWidthNum + groutWidthNum));
    const tilesPerColumn = Math.floor(height / (tileHeightNum + groutWidthNum));
    
    // Create the grid of tiles
    const tiles: React.ReactNode[] = [];
    for (let i = 0; i < tilesPerRow * tilesPerColumn; i++) {
      tiles.push(
        <View
          key={`tile-${i}`}
          style={{
            width: tileWidthNum,
            height: tileHeightNum,
            backgroundColor: tileColor || '#cccccc',
            margin: groutWidthNum / 2,
          }}
        />
      );
    }
    
    return (
      <View
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: groutColor || '#666666',
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignContent: 'flex-start',
          justifyContent: 'flex-start',
          padding: groutWidthNum / 2,
        }}
      >
        {tiles}
      </View>
    );
  };

  // For web, use a simplified visualization
  const renderWeb = () => {
    const { pattern } = config;
    
    // Different rendering based on pattern
    switch (pattern) {
      case 'grid':
      default:
        return renderWebGrid();
    }
  };

  return (
    <View style={[styles.container, { width, height }]}>
      {Platform.OS === 'web' ? renderWeb() : renderNative()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    overflow: 'hidden',
  },
});

export default TilePreview; 