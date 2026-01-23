import React, { ReactElement, useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { View, StyleSheet, Text, Platform, FlatList, ActivityIndicator, AppState, AppStateStatus, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { TileConfig } from '../../types/tileConfig';
import theme from '../../utils/theme';
import { layoutCache } from '../../utils/RoomLayoutCache';
import {
  getIsLargeLayout,
  shouldUseVirtualization,
  shouldUseProgressiveRendering,
  debounce,
  throttle,
  scheduleRender,
  createBatchedRenderer,
  checkMemoryWarning,
  getProgressiveBatchSize,
} from '../../utils/performanceUtils';

interface RoomLayoutVisualizationProps {
  roomWidth: number;
  roomLength: number;
  config: TileConfig;
  width: number;
  height: number;
  showCuttingLines?: boolean;
  showDimensions?: boolean;
}

const MIN_CUT_PERCENTAGE = 0.20;

interface TilePosition {
  offset: number;
  dimension: number;
  isCut: boolean;
  cutDimensionM: number;
}

interface LayoutResult {
  numTilesVisual: number;
  tilePositions: TilePosition[];
}

interface ScaledDimensions {
  scale: number;
  scaledTileWidth: number;
  scaledTileHeight: number;
  scaledGroutWidth: number;
  scaledRoomWidth: number;
  scaledRoomLength: number;
  roomXOffset: number;
  roomYOffset: number;
}

interface TileGridProps {
  tiles: { x: TilePosition; y: TilePosition; index: number }[];
  roomXOffset: number;
  roomYOffset: number;
  tileWidthM: number;
  tileHeightM: number;
  scale: number;
  showCuttingLines: boolean;
  config: TileConfig;
}

const TileGridMemo = React.memo<TileGridProps>(({ tiles, roomXOffset, roomYOffset, tileWidthM, tileHeightM, scale, showCuttingLines, config }) => {
  const renderTile = useCallback(({ item }: { item: typeof tiles[0] }) => {
    const { x, y } = item;
    
    if (x.dimension <= 1e-3 || y.dimension <= 1e-3) {
      return null;
    }

    const elements: ReactElement[] = [];

    elements.push(
      <Rect
        key={`tile-${item.index}`}
        x={roomXOffset + x.offset}
        y={roomYOffset + y.offset}
        width={x.dimension}
        height={y.dimension}
        fill={config.tileColor}
      />
    );

    if (showCuttingLines && (x.isCut || y.isCut)) {
      let cutText = '';
      const cutWidthCm = parseFloat((x.cutDimensionM * 100).toFixed(1));
      const cutHeightCm = parseFloat((y.cutDimensionM * 100).toFixed(1));
      const originalWidthCm = parseFloat((tileWidthM * 100).toFixed(1));
      const originalHeightCm = parseFloat((tileHeightM * 100).toFixed(1));

      const widthIsSignificantlyCut = Math.abs(cutWidthCm - originalWidthCm) > 0.1 && x.isCut;
      const heightIsSignificantlyCut = Math.abs(cutHeightCm - originalHeightCm) > 0.1 && y.isCut;
      
      if (widthIsSignificantlyCut && heightIsSignificantlyCut) {
        cutText = `${cutWidthCm}×${cutHeightCm}cm`;
      } else if (widthIsSignificantlyCut) {
        cutText = `${cutWidthCm}cm W`;
      } else if (heightIsSignificantlyCut) {
        cutText = `${cutHeightCm}cm H`;
      }
      
      if (cutText) {
        elements.push(
          <SvgText
            key={`text-${item.index}`}
            x={roomXOffset + x.offset + x.dimension / 2}
            y={roomYOffset + y.offset + y.dimension / 2}
            fontSize={Math.min(10, x.dimension / 3, y.dimension / 3)}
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

    return <React.Fragment key={`tile-${item.index}`}>{elements}</React.Fragment>;
  }, [roomXOffset, roomYOffset, tileWidthM, tileHeightM, scale, showCuttingLines, config.tileColor, config.groutColor]);

  return <>{tiles.map(renderTile)}</>;
});

const LoadingState = ({ message }: { message: string }) => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={theme.colors.primary} />
    <Text style={styles.loadingText}>{message}</Text>
  </View>
);

const calculateLayoutForDimension = (
  roomDimScaled: number,
  tileDimScaled: number,
  groutDimScaled: number,
  originalTileDimM: number
): LayoutResult => {
  if (tileDimScaled <= 0) return { numTilesVisual: 0, tilePositions: [] };

  const tilePositions: TilePosition[] = [];
  const minAllowedCutScaled = MIN_CUT_PERCENTAGE * tileDimScaled;
  const contentSpace = roomDimScaled - 2 * groutDimScaled;

  if (contentSpace < 1e-3) {
    return { numTilesVisual: 0, tilePositions: [] };
  }
  
  if (contentSpace < tileDimScaled && contentSpace >= 1e-3) {
    tilePositions.push({
      offset: groutDimScaled,
      dimension: contentSpace,
      isCut: true,
      cutDimensionM: contentSpace,
    });
    return { numTilesVisual: 1, tilePositions };
  }

  let N_candidate = Math.floor((contentSpace + groutDimScaled) / (tileDimScaled + groutDimScaled));
  if (N_candidate <= 0) N_candidate = 1;

  const calculatePlacement = (num_tiles_to_place: number): { success: boolean, positions: TilePosition[], final_N: number } => {
    const currentPositions: TilePosition[] = [];
    if (num_tiles_to_place <= 0) return { success: false, positions: [], final_N: 0 };

    const spaceForNTilesAndInternalGrouts = num_tiles_to_place * tileDimScaled + (num_tiles_to_place - 1) * groutDimScaled;
    let lastTileFinalDim = tileDimScaled;

    if (num_tiles_to_place === 1) {
      lastTileFinalDim = contentSpace;
      if (lastTileFinalDim > tileDimScaled) lastTileFinalDim = tileDimScaled;
      if (lastTileFinalDim < 0) lastTileFinalDim = 0;
    } else {
      const spaceUsedByPrevFullTilesAndGrouts = (num_tiles_to_place - 1) * (tileDimScaled + groutDimScaled);
      lastTileFinalDim = contentSpace - spaceUsedByPrevFullTilesAndGrouts;
      if (lastTileFinalDim < 0) lastTileFinalDim = 0;
      if (lastTileFinalDim > tileDimScaled + 1e-3) {
        lastTileFinalDim = tileDimScaled;
      }
    }

    if (num_tiles_to_place > 1 && lastTileFinalDim > 1e-3 && lastTileFinalDim < minAllowedCutScaled) {
      const totalIdealContentWidth = num_tiles_to_place * tileDimScaled + (num_tiles_to_place - 1) * groutDimScaled;
      const cutRequiredTotal = totalIdealContentWidth - contentSpace;

      if (cutRequiredTotal > 0) {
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
              cutDimensionM: currentDim,
            });
            currentOffset += currentDim + groutDimScaled;
          }
          return { success: true, positions: currentPositions, final_N: num_tiles_to_place };
        }
      }
      return { success: false, positions: [], final_N: num_tiles_to_place }; 
    }

    if (lastTileFinalDim < 1e-3 && num_tiles_to_place === 1 && contentSpace > 1e-3) {
      lastTileFinalDim = contentSpace;
    }

    let currentOffset = groutDimScaled;
    for (let i = 0; i < num_tiles_to_place; i++) {
      let currentDim = (i === num_tiles_to_place - 1) ? lastTileFinalDim : tileDimScaled;
      if (currentDim < 1e-3 && i === num_tiles_to_place -1 && num_tiles_to_place > 0) {
        continue;
      }
      if (currentDim < 1e-3 && num_tiles_to_place === 1) {
        continue;
      }

      currentPositions.push({
        offset: currentOffset,
        dimension: currentDim,
        isCut: Math.abs(currentDim - tileDimScaled) > 1e-3,
        cutDimensionM: currentDim,
      });
      currentOffset += currentDim + groutDimScaled;
    }
    return { success: true, positions: currentPositions, final_N: num_tiles_to_place };
  };
  
  let result = calculatePlacement(N_candidate);
  if (!result.success && N_candidate > 1) {
    result = calculatePlacement(N_candidate - 1);
    if (!result.success && N_candidate -1 > 0) {
      const singleTileAttempt = calculatePlacement(1);
      if (singleTileAttempt.success && singleTileAttempt.positions.length > 0) {
        result = singleTileAttempt;
      } else {
        if (contentSpace < tileDimScaled && contentSpace >= 1e-3) {
          tilePositions.push({
            offset: groutDimScaled,
            dimension: contentSpace,
            isCut: true,
            cutDimensionM: contentSpace,
          });
          return { numTilesVisual: 1, tilePositions };
        }
      }
    }
  }
  
  if (result.positions.length === 0 && contentSpace >= 1e-3 && contentSpace < tileDimScaled) {
    tilePositions.push({
      offset: groutDimScaled,
      dimension: contentSpace,
      isCut: true,
      cutDimensionM: contentSpace,
    });
    return { numTilesVisual: 1, tilePositions };
  }

  return { numTilesVisual: result.positions.length, tilePositions: result.positions };
};

const RoomLayoutVisualizationComponent: React.FC<RoomLayoutVisualizationProps> = ({
  roomWidth,
  roomLength,
  config,
  width,
  height,
  showCuttingLines = true,
  showDimensions = true,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);
  const batchedRendererRef = useRef<ReturnType<typeof createBatchedRenderer> | null>(null);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      setAppState(nextAppState);
    });

    return () => {
      subscription.remove();
      if (batchedRendererRef.current) {
        batchedRendererRef.current.cancel();
      }
    };
  }, []);

  const dimensionValues = useMemo(() => {
    return {
      tileWidthM: parseFloat(config.tileWidth) / 100,
      tileHeightM: parseFloat(config.tileHeight) / 100,
      groutWidthM: parseFloat(config.groutWidth) / 1000,
      roomWidthNum: parseFloat(roomWidth.toString()),
      roomLengthNum: parseFloat(roomLength.toString()),
    };
  }, [config.tileWidth, config.tileHeight, config.groutWidth, roomWidth, roomLength]);

  const isValid = useMemo(() => {
    const { tileWidthM, tileHeightM, groutWidthM, roomWidthNum, roomLengthNum } = dimensionValues;
    return (
      !isNaN(tileWidthM) && tileWidthM > 0 &&
      !isNaN(tileHeightM) && tileHeightM > 0 &&
      !isNaN(groutWidthM) && groutWidthM >= 0 &&
      !isNaN(roomWidthNum) && roomWidthNum > 0 &&
      !isNaN(roomLengthNum) && roomLengthNum > 0
    );
  }, [dimensionValues]);

  const scaledDimensions = useMemo<ScaledDimensions>(() => {
    if (!isValid) {
      return {
        scale: 1,
        scaledTileWidth: 0,
        scaledTileHeight: 0,
        scaledGroutWidth: 0,
        scaledRoomWidth: 0,
        scaledRoomLength: 0,
        roomXOffset: 0,
        roomYOffset: 0,
      };
    }

    const cacheKey = layoutCache.get(
      dimensionValues.roomWidthNum,
      dimensionValues.roomLengthNum,
      dimensionValues.tileWidthM,
      dimensionValues.tileHeightM,
      dimensionValues.groutWidthM,
      width,
      height
    );

    if (cacheKey) {
      return cacheKey;
    }

    const padding = 20;
    const availableSvgWidth = width - padding * 2;
    const availableSvgHeight = height - padding * 2;

    const scaleX = availableSvgWidth / dimensionValues.roomWidthNum;
    const scaleY = availableSvgHeight / dimensionValues.roomLengthNum;
    const scale = Math.min(scaleX, scaleY);

    const scaledRoomWidth = dimensionValues.roomWidthNum * scale;
    const scaledRoomLength = dimensionValues.roomLengthNum * scale;
    const scaledTileWidth = dimensionValues.tileWidthM * scale;
    const scaledTileHeight = dimensionValues.tileHeightM * scale;
    const scaledGroutWidth = dimensionValues.groutWidthM * scale;

    const roomXOffset = (width - scaledRoomWidth) / 2;
    const roomYOffset = (height - scaledRoomLength) / 2;

    const result: ScaledDimensions = {
      scale,
      scaledTileWidth,
      scaledTileHeight,
      scaledGroutWidth,
      scaledRoomWidth,
      scaledRoomLength,
      roomXOffset,
      roomYOffset,
    };

    layoutCache.set(
      dimensionValues.roomWidthNum,
      dimensionValues.roomLengthNum,
      dimensionValues.tileWidthM,
      dimensionValues.tileHeightM,
      dimensionValues.groutWidthM,
      width,
      height,
      {
        widthLayout: null,
        lengthLayout: null,
        ...result,
      }
    );

    return result;
  }, [isValid, dimensionValues, width, height]);

  const layoutCalculations = useMemo(() => {
    if (!isValid) {
      return {
        widthLayout: { numTilesVisual: 0, tilePositions: [] },
        lengthLayout: { numTilesVisual: 0, tilePositions: [] },
      };
    }

    const cacheResult = layoutCache.get(
      dimensionValues.roomWidthNum,
      dimensionValues.roomLengthNum,
      dimensionValues.tileWidthM,
      dimensionValues.tileHeightM,
      dimensionValues.groutWidthM,
      width,
      height
    );

    if (cacheResult?.widthLayout && cacheResult?.lengthLayout) {
      return {
        widthLayout: cacheResult.widthLayout as LayoutResult,
        lengthLayout: cacheResult.lengthLayout as LayoutResult,
      };
    }

    const widthLayout = calculateLayoutForDimension(
      scaledDimensions.scaledRoomWidth,
      scaledDimensions.scaledTileWidth,
      scaledDimensions.scaledGroutWidth,
      dimensionValues.tileWidthM
    );
    const lengthLayout = calculateLayoutForDimension(
      scaledDimensions.scaledRoomLength,
      scaledDimensions.scaledTileHeight,
      scaledDimensions.scaledGroutWidth,
      dimensionValues.tileHeightM
    );

    layoutCache.set(
      dimensionValues.roomWidthNum,
      dimensionValues.roomLengthNum,
      dimensionValues.tileWidthM,
      dimensionValues.tileHeightM,
      dimensionValues.groutWidthM,
      width,
      height,
      {
        ...layoutCache.get(
          dimensionValues.roomWidthNum,
          dimensionValues.roomLengthNum,
          dimensionValues.tileWidthM,
          dimensionValues.tileHeightM,
          dimensionValues.groutWidthM,
          width,
          height
        )!,
        widthLayout,
        lengthLayout,
      }
    );

    return { widthLayout, lengthLayout };
  }, [isValid, scaledDimensions, dimensionValues, width, height]);

  const tileCount = useMemo(() => {
    return layoutCalculations.widthLayout.numTilesVisual * layoutCalculations.lengthLayout.numTilesVisual;
  }, [layoutCalculations]);

  const isLargeLayout = useMemo(() => {
    return getIsLargeLayout(tileCount);
  }, [tileCount]);

  const useVirtualization = useMemo(() => {
    return shouldUseVirtualization(tileCount);
  }, [tileCount]);

  const useProgressive = useMemo(() => {
    return shouldUseProgressiveRendering(tileCount);
  }, [tileCount]);

  const memoryWarning = useMemo(() => {
    return checkMemoryWarning(tileCount);
  }, [tileCount]);

  const renderVisualization = useCallback((): ReactElement[] => {
    if (!isValid || tileCount === 0) return [];

    const elements: ReactElement[] = [];
    let elementId = 0;
    const addElement = (element: ReactElement) => {
      elements.push(React.cloneElement(element, { key: `vis-elem-${elementId++}` }));
    };

    addElement(
      <Rect
        x={scaledDimensions.roomXOffset}
        y={scaledDimensions.roomYOffset}
        width={scaledDimensions.scaledRoomWidth}
        height={scaledDimensions.scaledRoomLength}
        fill={config.groutColor} 
        stroke={theme.colors.primary}
        strokeWidth={1}
      />
    );
    
    let lastY = scaledDimensions.roomYOffset;
    addElement(<Rect x={scaledDimensions.roomXOffset} y={lastY} width={scaledDimensions.scaledRoomWidth} height={scaledDimensions.scaledGroutWidth} fill={config.groutColor} />);
    layoutCalculations.lengthLayout.tilePositions.forEach(tile => {
      lastY = scaledDimensions.roomYOffset + tile.offset + tile.dimension;
      if (scaledDimensions.scaledGroutWidth > 1e-3) {
        addElement(<Rect x={scaledDimensions.roomXOffset} y={lastY} width={scaledDimensions.scaledRoomWidth} height={scaledDimensions.scaledGroutWidth} fill={config.groutColor} />);
      }
    });

    let lastX = scaledDimensions.roomXOffset;
    addElement(<Rect x={lastX} y={scaledDimensions.roomYOffset} width={scaledDimensions.scaledGroutWidth} height={scaledDimensions.scaledRoomLength} fill={config.groutColor} />);
    layoutCalculations.widthLayout.tilePositions.forEach(tile => {
      lastX = scaledDimensions.roomXOffset + tile.offset + tile.dimension;
      if (scaledDimensions.scaledGroutWidth > 1e-3) {
        addElement(<Rect x={lastX} y={scaledDimensions.roomYOffset} width={scaledDimensions.scaledGroutWidth} height={scaledDimensions.scaledRoomLength} fill={config.groutColor} />);
      }
    });

    if (showDimensions) {
      addElement(
        <SvgText x={scaledDimensions.roomXOffset + scaledDimensions.scaledRoomWidth / 2} y={scaledDimensions.roomYOffset - 10} fontSize={12} fill={theme.colors.text} textAnchor="middle">
          {`${dimensionValues.roomWidthNum.toFixed(2)}m`}
        </SvgText>
      );
      addElement(
        <SvgText x={scaledDimensions.roomXOffset - 10} y={scaledDimensions.roomYOffset + scaledDimensions.scaledRoomLength / 2} fontSize={12} fill={theme.colors.text} textAnchor="middle" rotation={-90} originX={scaledDimensions.roomXOffset -10} originY={scaledDimensions.roomYOffset + scaledDimensions.scaledRoomLength/2}>
          {`${dimensionValues.roomLengthNum.toFixed(2)}m`}
        </SvgText>
      );
    }

    return elements;
  }, [isValid, tileCount, scaledDimensions, layoutCalculations, config.groutColor, showDimensions, dimensionValues.roomWidthNum, dimensionValues.roomLengthNum]);

  const tileGridData = useMemo(() => {
    const tiles: { x: TilePosition; y: TilePosition; index: number }[] = [];
    let index = 0;

    for (const yTile of layoutCalculations.lengthLayout.tilePositions) {
      for (const xTile of layoutCalculations.widthLayout.tilePositions) {
        tiles.push({ x: xTile, y: yTile, index: index++ });
      }
    }

    return tiles;
  }, [layoutCalculations]);

  useEffect(() => {
    if (useProgressive && appState === 'active' && tileCount > 0) {
      setIsLoading(true);
      setLoadingProgress(0);

      const batchSize = Platform.select({
        ios: 50,
        android: 30,
        web: 100,
      }) || 50;

      const renderer = createBatchedRenderer(
        new Array(tileCount).fill(() => {}),
        batchSize,
        (processed, total) => {
          const progress = processed / total;
          setLoadingProgress(progress);

          if (processed >= total) {
            scheduleRender(() => {
              setIsLoading(false);
            }, 'low');
          }
        }
      );

      batchedRendererRef.current = renderer;
      renderer.start();

      return () => {
        if (batchedRendererRef.current) {
          batchedRendererRef.current.cancel();
        }
      };
    } else {
      setIsLoading(false);
    }
  }, [useProgressive, appState, tileCount]);

  const renderTiles = useCallback(() => {
    if (tileCount === 0) return null;

    if (useVirtualization && Platform.OS !== 'web') {
      return (
        <TileGridMemo
          tiles={tileGridData}
          roomXOffset={scaledDimensions.roomXOffset}
          roomYOffset={scaledDimensions.roomYOffset}
          tileWidthM={dimensionValues.tileWidthM}
          tileHeightM={dimensionValues.tileHeightM}
          scale={scaledDimensions.scale}
          showCuttingLines={showCuttingLines}
          config={config}
        />
      );
    }

    return (
      <TileGridMemo
        tiles={tileGridData}
        roomXOffset={scaledDimensions.roomXOffset}
        roomYOffset={scaledDimensions.roomYOffset}
        tileWidthM={dimensionValues.tileWidthM}
        tileHeightM={dimensionValues.tileHeightM}
        scale={scaledDimensions.scale}
        showCuttingLines={showCuttingLines}
        config={config}
      />
    );
  }, [
    tileCount,
    useVirtualization,
    tileGridData,
    scaledDimensions.roomXOffset,
    scaledDimensions.roomYOffset,
    scaledDimensions.scale,
    dimensionValues.tileWidthM,
    dimensionValues.tileHeightM,
    showCuttingLines,
    config,
  ]);

  const WebRoomLayout = useCallback(() => (
    <div style={{ position: 'relative', width, height, backgroundColor: theme.colors.surface }}>
      <svg width={width} height={height}>
        {renderVisualization()}
        {renderTiles()}
      </svg>
    </div>
  ), [width, height, renderVisualization, renderTiles]);

  const NativeRoomLayout = useCallback(() => {
    const svgProps = Platform.select({
      ios: {
        width,
        height,
        viewBox: `0 0 ${width} ${height}`,
        style: { backgroundColor: theme.colors.surface },
      },
      android: {
        width,
        height,
        viewBox: `0 0 ${width} ${height}`,
        style: { backgroundColor: theme.colors.surface },
      },
      default: {
        width,
        height,
        viewBox: `0 0 ${width} ${height}`,
        style: { backgroundColor: theme.colors.surface },
      },
    });

    return (
      <Svg {...svgProps}>
        {renderVisualization()}
        {renderTiles()}
      </Svg>
    );
  }, [width, height, renderVisualization, renderTiles]);

  const handleKeyboardShow = useCallback(throttle(() => {
    layoutCache.clear();
  }, 1000), []);

  const handleKeyboardHide = useCallback(debounce(() => {
    layoutCache.clear();
  }, 500), []);

  useEffect(() => {
    const keyboardShowSub = Keyboard.addListener('keyboardDidShow', handleKeyboardShow);
    const keyboardHideSub = Keyboard.addListener('keyboardDidHide', handleKeyboardHide);

    return () => {
      keyboardShowSub.remove();
      keyboardHideSub.remove();
    };
  }, [handleKeyboardShow, handleKeyboardHide]);

  if (!isValid) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.errorText}>Invalid dimensions</Text>
      </View>
    );
  }

  if (memoryWarning && __DEV__) {
    console.warn(`[Memory Warning] Large layout detected: ${tileCount} tiles`);
  }

  const content = (
    <View style={[styles.container, { width, height }]}>
      {isLoading && isLargeLayout && <LoadingState message={`Loading layout... ${Math.round(loadingProgress * 100)}%`} />}
      {Platform.OS === 'web' ? <WebRoomLayout /> : <NativeRoomLayout />}
    </View>
  );

  if (Platform.OS !== 'web') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        {content}
      </SafeAreaView>
    );
  }

  return content;
};

const RoomLayoutVisualization = React.memo(RoomLayoutVisualizationComponent);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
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
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 12,
    color: theme.colors.text,
    fontSize: 14,
  },
});

export default RoomLayoutVisualization;
