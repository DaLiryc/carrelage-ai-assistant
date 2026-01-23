import React, { useEffect, useState, useMemo } from 'react';
import { View, StyleSheet, ActivityIndicator, Platform, Text } from 'react-native';
import { TilePattern } from '../../types/tileConfig';
import theme from '../../utils/theme';
import { 
  Gesture, 
  GestureDetector, 
  GestureHandlerRootView 
} from 'react-native-gesture-handler';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  runOnJS
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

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

interface TileData {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
  if (Platform.OS !== 'web') {
    try {
      Haptics.impactAsync(style);
    } catch (e) {
    }
  }
};

const TilePreview: React.FC<TilePreviewProps> = ({
  config,
  width,
  height,
  accessibilityLabel = 'Tile pattern preview',
  accessibilityHint = 'Double tap to reset zoom. Pinch to zoom and drag to pan.'
}) => {
  const { pattern, tileColor, groutColor, tileWidth, tileHeight, groutWidth } = config;
  
  const tileWidthNum = parseFloat(tileWidth) || 30;
  const tileHeightNum = parseFloat(tileHeight) || 30;
  const groutWidthNum = parseFloat(groutWidth) || 2;

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);
  const isInteracting = useSharedValue(false);

  const [tileData, setTileData] = useState<TileData[]>([]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const MIN_SCALE = 0.5;
  const MAX_SCALE = 4.0;
  const BATCH_SIZE = 100;

  useEffect(() => {
    setIsGenerating(true);
    const timer = setTimeout(() => {
      const newTileData: TileData[] = [];
      
      const baseScaleFactor = Math.min(
        width / (tileWidthNum * 8),
        height / (tileHeightNum * 8)
      );
      
      const scaledTileWidth = tileWidthNum * baseScaleFactor;
      const scaledTileHeight = tileHeightNum * baseScaleFactor;
      const scaledGroutWidth = groutWidthNum * baseScaleFactor;

      const renderWidth = width * 1.5; 
      const renderHeight = height * 1.5;
      
      const tilesPerRow = Math.ceil(renderWidth / (scaledTileWidth + scaledGroutWidth));
      const tilesPerColumn = Math.ceil(renderHeight / (scaledTileHeight + scaledGroutWidth));
      
      const startX = (width - renderWidth) / 2;
      const startY = (height - renderHeight) / 2;

      const addTile = (r: number, c: number, w: number, h: number, type: string) => {
        const x = startX + c * (scaledTileWidth + scaledGroutWidth) + scaledGroutWidth;
        const y = startY + r * (scaledTileHeight + scaledGroutWidth) + scaledGroutWidth;
        newTileData.push({
          key: `${type}-${r}-${c}`,
          x,
          y,
          width: w,
          height: h
        });
      };

      switch (pattern) {
        case 'brick':
          for (let row = 0; row < tilesPerColumn; row++) {
            const isOffsetRow = row % 2 === 1;
            const xOffset = isOffsetRow ? (scaledTileWidth + scaledGroutWidth) / 2 : 0;
            for (let col = 0; col < tilesPerRow; col++) {
               const x = startX + col * (scaledTileWidth + scaledGroutWidth) + scaledGroutWidth - xOffset;
               const y = startY + row * (scaledTileHeight + scaledGroutWidth) + scaledGroutWidth;
               newTileData.push({
                 key: `brick-${row}-${col}`,
                 x, y, width: scaledTileWidth, height: scaledTileHeight
               });
            }
          }
          break;
          
        case 'herringbone':
          for (let row = 0; row < tilesPerColumn; row++) {
            for (let col = 0; col < tilesPerRow; col++) {
               const x = startX + col * (scaledTileWidth + scaledGroutWidth) + scaledGroutWidth;
               const y = startY + row * (scaledTileHeight + scaledGroutWidth) + scaledGroutWidth;
               if ((row + col) % 2 === 0) {
                 newTileData.push({ key: `hb-h-${row}-${col}`, x, y, width: scaledTileWidth, height: scaledTileHeight });
               } else {
                 newTileData.push({ key: `hb-v-${row}-${col}`, x, y, width: scaledTileHeight, height: scaledTileWidth });
               }
            }
          }
          break;

        case 'grid':
        default:
          for (let row = 0; row < tilesPerColumn; row++) {
            for (let col = 0; col < tilesPerRow; col++) {
              addTile(row, col, scaledTileWidth, scaledTileHeight, 'grid');
            }
          }
      }

      setTileData(newTileData);
      setVisibleCount(Math.min(BATCH_SIZE, newTileData.length));
      setIsGenerating(false);
      
      scale.value = withTiming(1);
      translateX.value = withTiming(0);
      translateY.value = withTiming(0);
      savedScale.value = 1;
      savedTranslateX.value = 0;
      savedTranslateY.value = 0;
    }, 10);

    return () => clearTimeout(timer);
  }, [pattern, tileWidthNum, tileHeightNum, groutWidthNum, width, height]);

  useEffect(() => {
    if (visibleCount < tileData.length && visibleCount > 0) {
      let animationFrameId: number;
      
      const renderNextBatch = () => {
        setVisibleCount(prev => Math.min(prev + BATCH_SIZE, tileData.length));
      };
      
      animationFrameId = requestAnimationFrame(renderNextBatch);
      return () => cancelAnimationFrame(animationFrameId);
    }
  }, [visibleCount, tileData.length]);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      isInteracting.value = true;
    })
    .onUpdate((e) => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
      isInteracting.value = false;
      runOnJS(triggerHaptic)(Haptics.ImpactFeedbackStyle.Light);
    });

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      isInteracting.value = true;
    })
    .onUpdate((e) => {
      const newScale = savedScale.value * e.scale;
      if (newScale < MIN_SCALE) {
        scale.value = MIN_SCALE;
      } else if (newScale > MAX_SCALE) {
        scale.value = MAX_SCALE;
      } else {
        scale.value = newScale;
      }
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      isInteracting.value = false;
      runOnJS(triggerHaptic)(Haptics.ImpactFeedbackStyle.Medium);
    });
    
  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      scale.value = withSpring(1);
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      savedScale.value = 1;
      savedTranslateX.value = 0;
      savedTranslateY.value = 0;
      runOnJS(triggerHaptic)(Haptics.ImpactFeedbackStyle.Heavy);
    });

  const composedGestures = Gesture.Race(
    doubleTapGesture,
    Gesture.Simultaneous(panGesture, pinchGesture)
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value }
    ]
  }));

  const renderedTiles = useMemo(() => {
    return tileData.slice(0, visibleCount).map(tile => (
      <View
        key={tile.key}
        style={{
          position: 'absolute',
          left: tile.x,
          top: tile.y,
          width: tile.width,
          height: tile.height,
          backgroundColor: tileColor || '#cccccc',
          borderWidth: 1,
          borderColor: groutColor || '#666666',
        }}
      />
    ));
  }, [tileData, visibleCount, tileColor, groutColor]);

  const isLoading = isGenerating || visibleCount < tileData.length;

  return (
    <GestureHandlerRootView style={{ flex: 1, overflow: 'hidden' }}>
      <GestureDetector gesture={composedGestures}>
        <View 
          style={styles.container}
          accessible={true}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          accessibilityActions={[
            { name: 'activate', label: 'Reset Zoom' }
          ]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'activate') {
               scale.value = withSpring(1);
               translateX.value = withSpring(0);
               translateY.value = withSpring(0);
            }
          }}
        >
          <Animated.View 
            style={[
              { 
                width, 
                height, 
                backgroundColor: groutColor || '#666666',
              },
              animatedStyle
            ]}
          >
            {renderedTiles}
          </Animated.View>
          
          {isLoading && (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={theme.colors.primary} size="small" />
                <Text style={styles.loadingText}>
                  {isGenerating ? 'Calculating...' : `${Math.round((visibleCount / tileData.length) * 100)}%`}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.controlsHint} pointerEvents="none">
          </View>
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingContainer: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 12,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
    fontFamily: Platform.select({ ios: 'System', default: 'sans-serif' }),
  },
  controlsHint: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    opacity: 0.5,
  }
});

export default React.memo(TilePreview);
