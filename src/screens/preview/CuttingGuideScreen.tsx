/**
 * CuttingGuideScreen.tsx
 * Screen for displaying the tile cutting guide based on room dimensions and tile configuration.
 */
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  Dimensions,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp, useFocusEffect } from '@react-navigation/native';
import { List, Card, Title, Paragraph, Divider, Chip, Button as PaperButton } from 'react-native-paper';
import { RootStackParamList } from '../../navigation/types';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { TileConfig } from '../../types/tileConfig';
import RoomLayoutVisualization from '../../components/visualizations/RoomLayoutVisualization';
import { ProjectData, RoomDimensions } from '../../types/project';

// Define types for cutting information
export interface CutTileInfo {
  originalWidth: number;
  originalHeight: number;
  cutWidth: number;
  cutHeight: number;
  quantity: number;
  orientation: 'horizontal' | 'vertical' | 'both' | 'full';
  cutType: 'first-cut' | 'last-cut' | 'middle-cut' | 'full-tile';
}

export interface TilePlacementInfo {
    sizeCm: number;
    isCut: boolean;
    type: 'first' | 'middle' | 'last';
}

export interface CuttingDimensionInfo {
  dimensionName: 'Width' | 'Length';
  roomDimCm: number;
  tileDimCm: number;
  groutWidthCm: number;
  tiles: TilePlacementInfo[];
  numFullTiles: number;
  numCutTiles: number;
  actualNumTiles: number;
}

export interface CuttingGuideData {
  roomWidthCm: number;
  roomLengthCm: number;
  tileWidthCm: number;
  tileHeightCm: number;
  groutWidthCm: number;
  cutsByWidth: CuttingDimensionInfo;
  cutsByLength: CuttingDimensionInfo;
  cutPieces: CutTileInfo[];
  totalTilesNeeded: number;
  fullTilesNeeded: number;
  wasteFactorPercentage: number;
  tilesWithWaste: number;
}

const MIN_CUT_PERCENTAGE = 0.20; // 20% minimum cut rule

type CuttingGuideScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'CuttingGuide'
>;
type CuttingGuideScreenRouteProp = RouteProp<RootStackParamList, 'CuttingGuide'>;

interface Props {
  navigation: CuttingGuideScreenNavigationProp;
  route: CuttingGuideScreenRouteProp;
}

const CuttingGuideScreen: React.FC<Props> = ({ navigation, route }) => {
  const { projectData } = route.params;
  const [config, setConfig] = useState<TileConfig | null>(projectData.tileConfig || null);
  const [roomDimensions, setRoomDimensions] = useState<RoomDimensions>(projectData.dimensions);
  const [cuttingInfo, setCuttingInfo] = useState<CuttingGuideData | null>(null);
  const [loading, setLoading] = useState(true);
  const logger = useLogger('CuttingGuideScreen');

  const screenWidth = Dimensions.get('window').width;
  const visualizationSize = screenWidth * (Platform.OS === 'web' ? 0.5 : 0.9);

  useFocusEffect(
    React.useCallback(() => {
      if (projectData.tileConfig && projectData.dimensions) {
        setConfig(projectData.tileConfig);
        setRoomDimensions(projectData.dimensions);
        setLoading(true);
        try {
          const info = calculateCuttingInfoLogic(
            projectData.dimensions,
            projectData.tileConfig
          );
          setCuttingInfo(info);
          logger.log('Cutting guide calculated:', info);
        } catch (error: any) {
          logger.error('Error calculating cutting guide:', error.message, error.stack);
          Alert.alert('Error', `Could not calculate cutting guide: ${error.message}`);
          setCuttingInfo(null);
        }
        setLoading(false);
      } else {
        logger.warn('Project data incomplete for CuttingGuideScreen', projectData);
        Alert.alert(
          'Error',
          'Project data is incomplete. Please ensure tile configuration and room dimensions are set.'
        );
        setCuttingInfo(null);
        setLoading(false);
      }
      return () => {};
    }, [projectData, logger])
  );

  const calculateLayoutForDimensionCmLogic = (
    roomDimCm: number,
    tileDimCm: number,
    groutWidthCm: number,
    dimensionName: 'Width' | 'Length'
  ): CuttingDimensionInfo => {
    if (tileDimCm <= 0) {
      return {
        dimensionName,
        roomDimCm,
        tileDimCm,
        groutWidthCm,
        tiles: [],
        numFullTiles: 0,
        numCutTiles: 0,
        actualNumTiles: 0,
      };
    }

    const placedTilesArray: TilePlacementInfo[] = [];
    const minAllowedCutCm = MIN_CUT_PERCENTAGE * tileDimCm;
    const contentSpaceCm = roomDimCm - 2 * groutWidthCm;

    if (contentSpaceCm < 1e-3) {
        return { dimensionName, roomDimCm, tileDimCm, groutWidthCm, tiles: [], numFullTiles: 0, numCutTiles: 0, actualNumTiles: 0 };
    }

    if (contentSpaceCm < tileDimCm && contentSpaceCm >= 1e-3) {
        placedTilesArray.push({
            sizeCm: contentSpaceCm,
            isCut: true,
            type: 'first', // or 'single'
        });
        return { dimensionName, roomDimCm, tileDimCm, groutWidthCm, tiles: placedTilesArray, numFullTiles: 0, numCutTiles: 1, actualNumTiles: 1 };
    }

    let N_candidate = Math.floor((contentSpaceCm + groutWidthCm) / (tileDimCm + groutWidthCm));
    if (N_candidate <= 0) N_candidate = 1;

    const attemptPlacement = (num_tiles_to_place: number): { success: boolean; positions: TilePlacementInfo[] } => {
        const currentPositions: TilePlacementInfo[] = [];
        if (num_tiles_to_place <= 0) return { success: false, positions: [] };

        let lastTileFinalDimCm = tileDimCm;
        if (num_tiles_to_place === 1) {
            lastTileFinalDimCm = contentSpaceCm;
            if (lastTileFinalDimCm > tileDimCm) lastTileFinalDimCm = tileDimCm;
            if (lastTileFinalDimCm < 0) lastTileFinalDimCm = 0;
        } else {
            const spaceUsedByPrevFullTilesAndGrouts = (num_tiles_to_place - 1) * (tileDimCm + groutWidthCm);
            lastTileFinalDimCm = contentSpaceCm - spaceUsedByPrevFullTilesAndGrouts;
            if (lastTileFinalDimCm < 0) lastTileFinalDimCm = 0;
            if (lastTileFinalDimCm > tileDimCm + 1e-3) {
                 lastTileFinalDimCm = tileDimCm; // Cap, indicates N_candidate might be too low
            }
        }

        if (num_tiles_to_place > 1 && lastTileFinalDimCm > 1e-3 && lastTileFinalDimCm < minAllowedCutCm) {
            const totalIdealContentWidth = num_tiles_to_place * tileDimCm + (num_tiles_to_place - 1) * groutWidthCm;
            const cutRequiredTotal = totalIdealContentWidth - contentSpaceCm;
            if (cutRequiredTotal > 0) {
                const cutPerSide = cutRequiredTotal / 2.0;
                const firstCutDim = tileDimCm - cutPerSide;
                const finalCutDim = tileDimCm - cutPerSide;
                if (firstCutDim >= minAllowedCutCm && finalCutDim >= minAllowedCutCm && firstCutDim > 1e-3 && finalCutDim > 1e-3) {
                    for (let i = 0; i < num_tiles_to_place; i++) {
                        const currentDim = (i === 0) ? firstCutDim : (i === num_tiles_to_place - 1) ? finalCutDim : tileDimCm;
                        currentPositions.push({ sizeCm: currentDim, isCut: Math.abs(currentDim - tileDimCm) > 1e-3, type: i === 0 ? 'first' : (i === num_tiles_to_place - 1 ? 'last' : 'middle') });
                    }
                    return { success: true, positions: currentPositions };
                }
            }
            return { success: false, positions: [] };
        }
        
        if (lastTileFinalDimCm < 1e-3 && num_tiles_to_place === 1 && contentSpaceCm > 1e-3){
            lastTileFinalDimCm = contentSpaceCm;
        }

        for (let i = 0; i < num_tiles_to_place; i++) {
            let currentDim = (i === num_tiles_to_place - 1) ? lastTileFinalDimCm : tileDimCm;
            if (currentDim < 1e-3 && i === num_tiles_to_place -1 && num_tiles_to_place > 0) continue;
            if (currentDim < 1e-3 && num_tiles_to_place === 1) continue;
            currentPositions.push({ sizeCm: currentDim, isCut: Math.abs(currentDim - tileDimCm) > 1e-3, type: i === 0 ? 'first' : (i === num_tiles_to_place - 1 ? 'last' : 'middle') });
        }
        return { success: true, positions: currentPositions };
    };

    let result = attemptPlacement(N_candidate);
    if (!result.success && N_candidate > 1) {
        result = attemptPlacement(N_candidate - 1);
        if (!result.success && N_candidate - 1 > 0) {
             const singleTileAttempt = attemptPlacement(1);
             if(singleTileAttempt.success && singleTileAttempt.positions.length > 0) {
                 result = singleTileAttempt;
             } else {
                  if (contentSpaceCm < tileDimCm && contentSpaceCm >= 1e-3) {
                        placedTilesArray.push({ sizeCm: contentSpaceCm, isCut: true, type: 'first' });
                        return { dimensionName, roomDimCm, tileDimCm, groutWidthCm, tiles: placedTilesArray, numFullTiles: 0, numCutTiles: 1, actualNumTiles: 1 };
                    }
             }
        }
    }
    
    if (result.positions.length === 0 && contentSpaceCm >= 1e-3 && contentSpaceCm < tileDimCm) {
         placedTilesArray.push({ sizeCm: contentSpaceCm, isCut: true, type: 'first' });
         return { dimensionName, roomDimCm, tileDimCm, groutWidthCm, tiles: placedTilesArray, numFullTiles: 0, numCutTiles: 1, actualNumTiles: 1 };
    }

    let numFullTiles = 0;
    let numCutTiles = 0;
    result.positions.forEach(tile => {
      if (tile.isCut) numCutTiles++;
      else numFullTiles++;
    });

    return {
      dimensionName,
      roomDimCm,
      tileDimCm,
      groutWidthCm,
      tiles: result.positions,
      numFullTiles,
      numCutTiles,
      actualNumTiles: result.positions.length,
    };
  };

  const calculateCuttingInfoLogic = (
    currentRoomDimensions: RoomDimensions,
    currentConfig: TileConfig
  ): CuttingGuideData | null => {
    if (!currentConfig || !currentRoomDimensions) {
        logger.warn('CalculateCuttingInfoLogic called with null config or dimensions');
        return null;
    }

    const tileWidthCm = parseFloat(currentConfig.tileWidth);
    const tileHeightCm = parseFloat(currentConfig.tileHeight);
    const groutWidthCm = parseFloat(currentConfig.groutWidth) / 10;

    const roomWidthCm = currentRoomDimensions.width * 100;
    const roomLengthCm = currentRoomDimensions.length * 100;

    if (isNaN(tileWidthCm) || tileWidthCm <= 0 || isNaN(tileHeightCm) || tileHeightCm <= 0 || isNaN(groutWidthCm) || groutWidthCm < 0 || isNaN(roomWidthCm) || roomWidthCm <= 0 || isNaN(roomLengthCm) || roomLengthCm <= 0) {
      logger.error('Invalid dimensions for calculation in CalculateCuttingInfoLogic', {tileWidthCm, tileHeightCm, groutWidthCm, roomWidthCm, roomLengthCm });
      throw new Error('Invalid dimensions provided for calculation.');
    }

    const cutsByWidth = calculateLayoutForDimensionCmLogic(roomWidthCm, tileWidthCm, groutWidthCm, 'Width');
    const cutsByLength = calculateLayoutForDimensionCmLogic(roomLengthCm, tileHeightCm, groutWidthCm, 'Length');

    const cutPiecesMap: Map<string, CutTileInfo> = new Map();
    cutsByLength.tiles.forEach(rowTile => {
      cutsByWidth.tiles.forEach(colTile => {
        const isCutWidth = colTile.isCut;
        const isCutHeight = rowTile.isCut;
        let orientation: 'horizontal' | 'vertical' | 'both' | 'full';
        let cutType: 'first-cut' | 'last-cut' | 'middle-cut' | 'full-tile';

        if (!isCutWidth && !isCutHeight) {
          orientation = 'full';
          cutType = 'full-tile';
        } else if (isCutWidth && !isCutHeight) {
          orientation = 'vertical';
          cutType = colTile.type === 'first' ? 'first-cut' : (colTile.type === 'last' ? 'last-cut' : 'middle-cut');
        } else if (!isCutWidth && isCutHeight) {
          orientation = 'horizontal';
          cutType = rowTile.type === 'first' ? 'first-cut' : (rowTile.type === 'last' ? 'last-cut' : 'middle-cut');
        } else {
          orientation = 'both';
          cutType = colTile.type !== 'middle' ? (colTile.type === 'first' ? 'first-cut' : 'last-cut') :
                    (rowTile.type !== 'middle' ? (rowTile.type === 'first' ? 'first-cut' : 'last-cut') : 'middle-cut');
        }
        
        const pieceKey = `${colTile.sizeCm.toFixed(1)}x${rowTile.sizeCm.toFixed(1)}-${orientation}-${cutType}`;
        if (cutPiecesMap.has(pieceKey)) {
          cutPiecesMap.get(pieceKey)!.quantity++;
        } else {
          cutPiecesMap.set(pieceKey, {
            originalWidth: tileWidthCm,
            originalHeight: tileHeightCm,
            cutWidth: colTile.sizeCm,
            cutHeight: rowTile.sizeCm,
            quantity: 1,
            orientation,
            cutType
          });
        }
      });
    });

    const cutPieces = Array.from(cutPiecesMap.values());
    const totalTilesNeeded = cutPieces.reduce((sum, piece) => sum + piece.quantity, 0);
    const fullTilesNeeded = cutPieces.filter(p => p.orientation === 'full').reduce((sum, p) => sum + p.quantity, 0);
    const wasteFactorPercentage = currentConfig.wasteFactor ?? 10;
    const tilesWithWaste = Math.ceil(totalTilesNeeded * (1 + wasteFactorPercentage / 100));

    return {
      roomWidthCm,
      roomLengthCm,
      tileWidthCm,
      tileHeightCm,
      groutWidthCm,
      cutsByWidth,
      cutsByLength,
      cutPieces,
      totalTilesNeeded,
      fullTilesNeeded,
      wasteFactorPercentage,
      tilesWithWaste,
    };
  };
  
  const handleShare = async () => {
    if (!cuttingInfo || !config) return;
    try {
      const { exportToPDF } = await import('../../utils/export/ExportUtils');
      const filePath = await exportToPDF(
        projectData,
        { totalTiles: cuttingInfo.totalTilesNeeded, wholeTiles: cuttingInfo.fullTilesNeeded, cutTiles: cuttingInfo.totalTilesNeeded - cuttingInfo.fullTilesNeeded, tiles: cuttingInfo.cutPieces, wastagePercentage: cuttingInfo.wasteFactorPercentage },
        null,
        { includeLayout: true, includeCuttingGuide: true, includeMaterialList: false }
      );
      const { shareExportedFile } = await import('../../utils/export/ExportUtils');
      await shareExportedFile(filePath);
    } catch (error) {
      logger.error('Error sharing PDF:', error);
      Alert.alert('Error', 'Failed to export PDF. Please try again.');
    }
  };
  
  const handleExportCsv = async () => {
    if (!cuttingInfo || !config) return;
    try {
      const { exportCuttingGuideToCSV } = await import('../../utils/export/ExportUtils');
      const filePath = await exportCuttingGuideToCSV(projectData.name, cuttingInfo);
      const { shareExportedFile } = await import('../../utils/export/ExportUtils');
      await shareExportedFile(filePath);
    } catch (error) {
      logger.error('Error exporting CSV:', error);
      Alert.alert('Error', 'Failed to export CSV. Please try again.');
    }
  };

  const renderCutPiece = (item: CutTileInfo, index: number) => (
    <Card key={index} style={styles.card}>
      <Card.Content>
        <Title style={styles.cardTitle}>
          Cut Piece: {item.cutWidth.toFixed(1)}cm x {item.cutHeight.toFixed(1)}cm
        </Title>
        <Paragraph>Quantity: {item.quantity}</Paragraph>
        <Paragraph>
          Original Size: {item.originalWidth.toFixed(1)}cm x {item.originalHeight.toFixed(1)}cm
        </Paragraph>
        <Paragraph>Orientation: {item.orientation} {item.orientation !== 'full' ? '(Cut)':'(Full)'}</Paragraph> 
         <Paragraph>Type: {item.cutType}</Paragraph>
      </Card.Content>
    </Card>
  );

  const renderDimensionInfo = (info: CuttingDimensionInfo | undefined, dimLabel: string) => {
    if (!info) return <Paragraph>Not calculated for {dimLabel}.</Paragraph>;
    // const layoutType = info.adjustedLayout ? 'Adjusted (2 cuts)' : 'Standard (1 cut or full)';
    // Infer layout type based on actual cuts for more robust display
    let layoutDescription = 'Standard';
    if (info.tiles.length > 1) {
        const firstTile = info.tiles[0];
        const lastTile = info.tiles[info.tiles.length - 1];
        if (firstTile.isCut && lastTile.isCut && Math.abs(firstTile.sizeCm - lastTile.sizeCm) < 1e-1 && info.tiles.length > 1) {
            layoutDescription = 'Adjusted (2 similar cuts)';
        } else if (firstTile.isCut && lastTile.isCut && info.tiles.length > 1) {
            layoutDescription = 'Adjusted (2 different cuts)';
        } else if (firstTile.isCut || lastTile.isCut) {
            layoutDescription = 'Standard (1 edge cut)';
        } else {
            layoutDescription = 'Standard (all full tiles in row/col)';
        }
    } else if (info.tiles.length === 1 && info.tiles[0].isCut) {
        layoutDescription = 'Single Cut Tile';
    } else if (info.tiles.length === 1 && !info.tiles[0].isCut) {
        layoutDescription = 'Single Full Tile';
    }


    return (
      <View style={styles.dimensionInfoContainer}>
        <Title style={styles.subHeader}>{dimLabel} Cuts</Title>
        <Paragraph>Room {info.dimensionName}: {info.roomDimCm.toFixed(1)} cm</Paragraph>
        <Paragraph>Tile {info.dimensionName}: {info.tileDimCm.toFixed(1)} cm</Paragraph>
        <Paragraph>Grout: {info.groutWidthCm.toFixed(1)} cm</Paragraph>
        <Paragraph>Layout: {layoutDescription}</Paragraph>
        <List.Section title={`Tiles along ${info.dimensionName} (${info.actualNumTiles} total)`}>
          {info.tiles.map((tile, idx) => (
            <List.Item
              key={`${dimLabel}-tile-${idx}`}
              title={`${tile.type} tile: ${tile.sizeCm.toFixed(1)} cm`}
              description={tile.isCut ? 'Cut Tile' : 'Full Tile'}
              left={() => <List.Icon icon={tile.isCut ? "content-cut" : "checkbox-blank-outline"} />}
            />
          ))}
        </List.Section>
        <Paragraph>Full Tiles: {info.numFullTiles}, Cut Tiles: {info.numCutTiles}</Paragraph>
      </View>
    );
  };
  
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Calculating...</Text>
      </SafeAreaView>
    );
  }

  if (!cuttingInfo || !config) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>
          Could not generate cutting guide. Please check your project configuration.
        </Text>
        <PaperButton mode="contained" onPress={() => navigation.goBack()} style={styles.button}>
          Go Back
        </PaperButton>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.header}>Cutting Guide for {projectData.name}</Text>
        
        <Card style={styles.summaryCard}>
            <Card.Content>
                <Title>Summary</Title>
                <Paragraph>Room: {cuttingInfo.roomWidthCm.toFixed(1)}cm W x {cuttingInfo.roomLengthCm.toFixed(1)}cm L</Paragraph>
                <Paragraph>Tile: {cuttingInfo.tileWidthCm.toFixed(1)}cm W x {cuttingInfo.tileHeightCm.toFixed(1)}cm H</Paragraph>
                <Paragraph>Grout: {cuttingInfo.groutWidthCm.toFixed(1)}cm</Paragraph>
                <Divider style={styles.divider} />
                <Paragraph style={styles.emphasis}>Total Tiles Needed (raw): {cuttingInfo.totalTilesNeeded}</Paragraph>
                <Paragraph>Full Tiles: {cuttingInfo.fullTilesNeeded}</Paragraph>
                <Paragraph>Waste Factor: {cuttingInfo.wasteFactorPercentage}%</Paragraph>
                <Paragraph style={styles.emphasis}>Total Tiles with Waste: {cuttingInfo.tilesWithWaste}</Paragraph>
            </Card.Content>
        </Card>

        {config && roomDimensions && (
              <View style={styles.visualizationContainer}>
            <Text style={styles.subHeader}>Room Layout Visualization</Text>
                <RoomLayoutVisualization
                  roomWidth={roomDimensions.width}
                  roomLength={roomDimensions.length}
                  config={config}
                  width={visualizationSize}
                  height={visualizationSize * (roomDimensions.length / roomDimensions.width > 0 ? roomDimensions.length / roomDimensions.width : 1) }
                  showCuttingLines={true}
                  showDimensions={true}
                />
              </View>
            )}
        
        {renderDimensionInfo(cuttingInfo.cutsByWidth, 'Widthwise')}
        <Divider style={styles.divider} />
        {renderDimensionInfo(cuttingInfo.cutsByLength, 'Lengthwise')}
        <Divider style={styles.divider} />

        <Title style={styles.subHeader}>Required Cut Pieces</Title>
        {cuttingInfo.cutPieces.length > 0 ? (
          cuttingInfo.cutPieces.map(renderCutPiece)
        ) : (
          <Paragraph>No specific cut pieces required (all full tiles or no tiles).</Paragraph>
        )}

        <View style={styles.buttonContainer}>
          <PaperButton 
            icon="share-variant" 
            mode="contained" 
            onPress={handleShare} 
            style={styles.button}
            disabled={loading || !cuttingInfo}
          >
            Share as PDF
          </PaperButton>
           <PaperButton 
            icon="file-excel-box" 
            mode="outlined" 
            onPress={handleExportCsv} 
            style={styles.button}
            disabled={loading || !cuttingInfo}
          >
            Export as CSV
          </PaperButton>
          <PaperButton mode="outlined" onPress={() => navigation.goBack()} style={styles.button}>
            Back to Project
          </PaperButton>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: Platform.OS === 'web' ? 20 : 10,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  subHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  summaryCard: {
    marginBottom: 16,
    elevation: 2,
    backgroundColor: theme.colors.surface,
  },
  card: {
    marginBottom: 12,
    elevation: 1,
    backgroundColor: theme.colors.surface,
  },
  cardTitle: {
    color: theme.colors.primary,
  },
  dimensionInfoContainer: {
    marginBottom: 16,
    padding: 10,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.roundness,
  },
  visualizationContainer: {
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.roundness,
    backgroundColor: theme.colors.surface,
  },
  buttonContainer: {
    marginTop: 20,
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    justifyContent: Platform.OS === 'web' ? 'space-around' : 'center',
    alignItems: Platform.OS === 'web' ? 'center' : 'stretch',
  },
  button: {
    marginVertical: 8,
    marginHorizontal: Platform.OS === 'web' ? 8 : 0,
  },
  loadingText: {
    marginTop: 10,
    textAlign: 'center',
    color: theme.colors.text,
  },
  errorText: {
    textAlign: 'center',
    color: theme.colors.error,
    fontSize: 16,
    padding: 20,
  },
  divider: {
    marginVertical: 16,
    backgroundColor: theme.colors.border,
  },
  emphasis: {
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
});

export default CuttingGuideScreen; 