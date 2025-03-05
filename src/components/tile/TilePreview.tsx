import React, { useRef, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { TileConfig, TilePattern } from '../../types/tileConfig';

interface TilePreviewProps {
  config: TileConfig;
  width: number;
  height: number;
}

const TilePreview: React.FC<TilePreviewProps> = ({ config, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw the tile pattern based on configuration
    drawTilePattern(ctx, config, width, height);
  }, [config, width, height]);

  const drawTilePattern = (
    ctx: CanvasRenderingContext2D,
    config: TileConfig,
    canvasWidth: number,
    canvasHeight: number
  ) => {
    const { pattern, tileColor, groutColor, tileWidth, tileHeight, groutWidth } = config;
    
    // Convert string values to numbers
    const tileWidthNum = parseFloat(tileWidth);
    const tileHeightNum = parseFloat(tileHeight);
    const groutWidthNum = parseFloat(groutWidth);
    
    // If any dimension is invalid, don't render
    if (isNaN(tileWidthNum) || isNaN(tileHeightNum) || isNaN(groutWidthNum)) {
      return;
    }

    // Set scale factor to fit the canvas
    const scaleFactor = Math.min(
      canvasWidth / (tileWidthNum * 10),
      canvasHeight / (tileHeightNum * 10)
    );

    // Scaled dimensions
    const scaledTileWidth = tileWidthNum * scaleFactor;
    const scaledTileHeight = tileHeightNum * scaleFactor;
    const scaledGroutWidth = groutWidthNum * scaleFactor;

    // Fill background with grout color
    ctx.fillStyle = groutColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw tiles based on pattern
    switch (pattern) {
      case 'grid':
        drawGridPattern(ctx, scaledTileWidth, scaledTileHeight, scaledGroutWidth, tileColor, canvasWidth, canvasHeight);
        break;
      case 'brick':
        drawBrickPattern(ctx, scaledTileWidth, scaledTileHeight, scaledGroutWidth, tileColor, canvasWidth, canvasHeight);
        break;
      case 'herringbone':
        drawHerringbonePattern(ctx, scaledTileWidth, scaledTileHeight, scaledGroutWidth, tileColor, canvasWidth, canvasHeight);
        break;
      case 'diagonal':
        drawDiagonalPattern(ctx, scaledTileWidth, scaledTileHeight, scaledGroutWidth, tileColor, canvasWidth, canvasHeight);
        break;
      case 'basketweave':
        drawBasketweavePattern(ctx, scaledTileWidth, scaledTileHeight, scaledGroutWidth, tileColor, canvasWidth, canvasHeight);
        break;
      default:
        drawGridPattern(ctx, scaledTileWidth, scaledTileHeight, scaledGroutWidth, tileColor, canvasWidth, canvasHeight);
    }
  };

  const drawGridPattern = (
    ctx: CanvasRenderingContext2D,
    tileWidth: number,
    tileHeight: number,
    groutWidth: number,
    tileColor: string,
    canvasWidth: number,
    canvasHeight: number
  ) => {
    ctx.fillStyle = tileColor;
    
    for (let y = groutWidth; y < canvasHeight; y += tileHeight + groutWidth) {
      for (let x = groutWidth; x < canvasWidth; x += tileWidth + groutWidth) {
        ctx.fillRect(x, y, tileWidth, tileHeight);
      }
    }
  };

  const drawBrickPattern = (
    ctx: CanvasRenderingContext2D,
    tileWidth: number,
    tileHeight: number,
    groutWidth: number,
    tileColor: string,
    canvasWidth: number,
    canvasHeight: number
  ) => {
    ctx.fillStyle = tileColor;
    
    for (let y = groutWidth; y < canvasHeight; y += tileHeight + groutWidth) {
      const rowOffset = Math.floor(y / (tileHeight + groutWidth)) % 2 === 0 ? 0 : (tileWidth + groutWidth) / 2;
      
      for (let x = groutWidth - rowOffset; x < canvasWidth; x += tileWidth + groutWidth) {
        ctx.fillRect(x, y, tileWidth, tileHeight);
      }
    }
  };

  const drawHerringbonePattern = (
    ctx: CanvasRenderingContext2D,
    tileWidth: number,
    tileHeight: number,
    groutWidth: number,
    tileColor: string,
    canvasWidth: number,
    canvasHeight: number
  ) => {
    ctx.fillStyle = tileColor;
    
    // For herringbone, we need to rotate tiles
    const unitSize = tileWidth + tileHeight + groutWidth * 2;
    
    for (let y = 0; y < canvasHeight + unitSize; y += unitSize) {
      for (let x = 0; x < canvasWidth + unitSize; x += unitSize) {
        // Draw vertical tile
        ctx.fillRect(
          x, 
          y + groutWidth, 
          tileWidth, 
          tileHeight
        );
        
        // Draw horizontal tile
        ctx.fillRect(
          x + groutWidth + tileWidth, 
          y, 
          tileHeight, 
          tileWidth
        );
      }
    }
  };

  const drawDiagonalPattern = (
    ctx: CanvasRenderingContext2D,
    tileWidth: number,
    tileHeight: number,
    groutWidth: number,
    tileColor: string,
    canvasWidth: number,
    canvasHeight: number
  ) => {
    ctx.fillStyle = tileColor;
    
    // Save the current context state
    ctx.save();
    
    // Translate to center of canvas
    ctx.translate(canvasWidth / 2, canvasHeight / 2);
    
    // Rotate 45 degrees
    ctx.rotate(Math.PI / 4);
    
    // Scale to fit
    const diagonalScale = 0.7;
    ctx.scale(diagonalScale, diagonalScale);
    
    // Translate back
    ctx.translate(-canvasWidth / 2, -canvasHeight / 2);
    
    // Draw grid pattern
    drawGridPattern(
      ctx, 
      tileWidth, 
      tileHeight, 
      groutWidth, 
      tileColor, 
      canvasWidth * 2, 
      canvasHeight * 2
    );
    
    // Restore the context
    ctx.restore();
  };

  const drawBasketweavePattern = (
    ctx: CanvasRenderingContext2D,
    tileWidth: number,
    tileHeight: number,
    groutWidth: number,
    tileColor: string,
    canvasWidth: number,
    canvasHeight: number
  ) => {
    ctx.fillStyle = tileColor;
    
    const unitWidth = tileWidth * 2 + groutWidth;
    const unitHeight = tileHeight * 2 + groutWidth;
    
    for (let y = groutWidth; y < canvasHeight; y += unitHeight + groutWidth) {
      for (let x = groutWidth; x < canvasWidth; x += unitWidth + groutWidth) {
        // Draw horizontal pair
        ctx.fillRect(x, y, tileWidth * 2, tileHeight);
        
        // Draw vertical pair
        ctx.fillRect(x, y + tileHeight + groutWidth, tileWidth, tileHeight);
        ctx.fillRect(x + tileWidth + groutWidth, y + tileHeight + groutWidth, tileWidth, tileHeight);
      }
    }
  };

  return (
    <View style={[styles.container, { width, height }]}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: '100%', height: '100%' }}
      />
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