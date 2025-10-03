/**
 * TilePreview.tsx
 * Performance-optimized component for rendering tile pattern previews.
 * Uses React Native Views for better performance and compatibility.
 */
import React, { useRef, useEffect, useState, useMemo } from 'react';
import { View } from 'react-native';
import { TilePattern } from '../../types/tileConfig';
import {
  PerformanceMonitor,
  MemoryManager,
  getOptimizedConfig,
  optimizeLayoutForPerformance,
  throttle
} from '../../utils/performance/MobileOptimizer';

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
}

const TilePreview: React.FC<TilePreviewProps> = ({
  config,
  width,
  height,
  accessibilityLabel = 'Tile pattern preview',
  accessibilityHint = 'Shows how your selected tile pattern will look'
}) => {
  const containerRef = useRef<any>(null);
  const performanceMonitor = useRef(new PerformanceMonitor());
  const memoryManager = useRef(MemoryManager.getInstance());

  const { pattern, tileColor, groutColor, tileWidth, tileHeight, groutWidth } = config;

  // Performance optimization state
  const [renderQuality, setRenderQuality] = useState<'high' | 'medium' | 'low'>('high');

  // Convert string values to numbers
  const tileWidthNum = parseFloat(tileWidth) || 30;
  const tileHeightNum = parseFloat(tileHeight) || 30;
  const groutWidthNum = parseFloat(groutWidth) || 2;

  // Performance monitoring
  useEffect(() => {
    performanceMonitor.current.startMonitoring();

    const monitorInterval = setInterval(() => {
      performanceMonitor.current.recordFrame();

      if (!performanceMonitor.current.isPerformanceGood()) {
        // Reduce quality if performance is poor
        setRenderQuality(prev => {
          if (prev === 'high') return 'medium';
          if (prev === 'medium') return 'low';
          return 'low';
        });
      }
    }, 1000);

    return () => {
      clearInterval(monitorInterval);
    };
  }, []);

  // Memory usage monitoring
  useEffect(() => {
    const memoryInterval = setInterval(() => {
      memoryManager.current.updateMemoryUsage(50); // Mock memory usage
    }, 5000);

    return () => clearInterval(memoryInterval);
  }, []);

  // Optimized tile rendering using React Native Views
  const renderTiles = useMemo(() => {
    const tiles: React.ReactNode[] = [];

    // Calculate scale factor based on render quality
    const baseScaleFactor = Math.min(
      width / (tileWidthNum * 8),
      height / (tileHeightNum * 8)
    );

    let scaleFactor = baseScaleFactor;
    if (renderQuality === 'medium') scaleFactor *= 0.7;
    if (renderQuality === 'low') scaleFactor *= 0.5;

    const scaledTileWidth = tileWidthNum * scaleFactor;
    const scaledTileHeight = tileHeightNum * scaleFactor;
    const scaledGroutWidth = groutWidthNum * scaleFactor;

    // Limit number of tiles for performance
    const maxTiles = renderQuality === 'low' ? 20 : renderQuality === 'medium' ? 50 : 100;
    let tileCount = 0;

    const addTile = (x: number, y: number, w: number, h: number, key: string) => {
      if (tileCount >= maxTiles) return;

      tiles.push(
        <View
          key={key}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: w,
            height: h,
            backgroundColor: tileColor || '#cccccc',
            borderWidth: scaledGroutWidth,
            borderColor: groutColor || '#666666',
          }}
        />
      );
      tileCount++;
    };

    // Calculate number of tiles that can fit
    const tilesPerRow = Math.ceil(width / (scaledTileWidth + scaledGroutWidth));
    const tilesPerColumn = Math.ceil(height / (scaledTileHeight + scaledGroutWidth));

    switch (pattern) {
      case 'grid':
        // Simple grid pattern
        for (let row = 0; row < Math.min(tilesPerColumn, 10); row++) {
          for (let col = 0; col < Math.min(tilesPerRow, 10); col++) {
            const x = col * (scaledTileWidth + scaledGroutWidth) + scaledGroutWidth;
            const y = row * (scaledTileHeight + scaledGroutWidth) + scaledGroutWidth;
            addTile(x, y, scaledTileWidth, scaledTileHeight, `grid-${row}-${col}`);
          }
        }
        break;

      case 'brick':
        // Brick pattern with offset rows
        for (let row = 0; row < Math.min(tilesPerColumn, 8); row++) {
          const isOffsetRow = row % 2 === 1;
          const xOffset = isOffsetRow ? (scaledTileWidth + scaledGroutWidth) / 2 : 0;

          for (let col = 0; col < Math.min(tilesPerRow, 10); col++) {
            const x = col * (scaledTileWidth + scaledGroutWidth) + scaledGroutWidth - xOffset;
            const y = row * (scaledTileHeight + scaledGroutWidth) + scaledGroutWidth;
            addTile(x, y, scaledTileWidth, scaledTileHeight, `brick-${row}-${col}`);
          }
        }
        break;

      case 'herringbone':
        // Simplified herringbone pattern
        for (let row = 0; row < Math.min(tilesPerColumn, 6); row++) {
          for (let col = 0; col < Math.min(tilesPerRow, 8); col++) {
            const x = col * (scaledTileWidth + scaledGroutWidth) + scaledGroutWidth;
            const y = row * (scaledTileHeight + scaledGroutWidth) + scaledGroutWidth;

            // Alternate between horizontal and vertical tiles
            if ((row + col) % 2 === 0) {
              addTile(x, y, scaledTileWidth, scaledTileHeight, `herringbone-h-${row}-${col}`);
            } else {
              addTile(x, y, scaledTileHeight, scaledTileWidth, `herringbone-v-${row}-${col}`);
            }
          }
        }
        break;

      default:
        // Default grid pattern
        for (let row = 0; row < Math.min(tilesPerColumn, 8); row++) {
          for (let col = 0; col < Math.min(tilesPerRow, 8); col++) {
            const x = col * (scaledTileWidth + scaledGroutWidth) + scaledGroutWidth;
            const y = row * (scaledTileHeight + scaledGroutWidth) + scaledGroutWidth;
            addTile(x, y, scaledTileWidth, scaledTileHeight, `default-${row}-${col}`);
          }
        }
    }

    return tiles;
  }, [pattern, tileColor, groutColor, tileWidthNum, tileHeightNum, groutWidthNum, width, height, renderQuality]);

  return (
    <View
      ref={containerRef}
      style={{
        width,
        height,
        backgroundColor: groutColor || '#666666',
        position: 'relative',
        overflow: 'hidden'
      }}
      accessible={true}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      testID="tile-preview"
    >
      {renderTiles}
    </View>
  );
};

export default TilePreview; 