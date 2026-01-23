import { ProjectData, TileConfig, isRectangularDimensions } from '../storage/StorageUtils';
import { calculateOptimalLayout, OptimizationOptions } from './calculations/LayoutOptimizer';

export type TilePattern = 'grid' | 'brick' | 'herringbone' | 'diagonal' | 'basketweave';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export type DifficultyRating = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type RoomShape = 'rectangular' | 'square' | 'wide' | 'narrow' | 'irregular';

export interface PatternRecommendation {
  pattern: TilePattern;
  confidence: ConfidenceLevel;
  difficulty: DifficultyRating;
  wasteFactor: number;
  reason: string;
  wasteSavings: number;
  estimatedTiles: number;
}

export interface PatternRecommendationResult {
  primaryRecommendation: PatternRecommendation;
  alternativeRecommendations: PatternRecommendation[];
  roomAnalysis: RoomAnalysis;
}

export interface RoomAnalysis {
  shape: RoomShape;
  area: number;
  aspectRatio: number;
  tileArea: number;
  tileSizeCategory: 'small' | 'medium' | 'large';
  roomSizeCategory: 'small' | 'medium' | 'large';
}

interface PatternScore {
  pattern: TilePattern;
  score: number;
  wasteFactor: number;
  difficulty: DifficultyRating;
}

export function getPatternRecommendations(
  project: ProjectData,
  userSkillLevel: DifficultyRating = 'Intermediate'
): PatternRecommendationResult {
  if (!project.tileConfig) {
    throw new Error('Tile configuration is required for pattern recommendations');
  }

  const roomAnalysis = analyzeRoom(project);
  const patternScores = evaluatePatterns(project, roomAnalysis, userSkillLevel);
  
  const sortedPatterns = patternScores.sort((a, b) => b.score - a.score);
  
  const primaryPattern = sortedPatterns[0];
  const alternativePatterns = sortedPatterns.slice(1, 3);
  
  const layoutResult = calculateOptimalLayout(project);
  const wasteFactors = calculateWasteFactors(project);
  
  const primaryRecommendation = createRecommendation(
    primaryPattern,
    project,
    layoutResult,
    wasteFactors[primaryPattern.pattern] || wasteFactors.grid,
    sortedPatterns
  );
  
  const alternativeRecommendations = alternativePatterns.map(pattern =>
    createRecommendation(
      pattern,
      project,
      layoutResult,
      wasteFactors[pattern.pattern] || wasteFactors.grid,
      sortedPatterns
    )
  );

  return {
    primaryRecommendation,
    alternativeRecommendations,
    roomAnalysis
  };
}

function analyzeRoom(project: ProjectData): RoomAnalysis {
  let width = 0;
  let length = 0;
  let area = 0;
  
  if (isRectangularDimensions(project.dimensions)) {
    width = project.dimensions.width;
    length = project.dimensions.length;
    area = width * length;
  } else {
    area = (project.dimensions as any).area || project.area || 0;
  }

  const aspectRatio = width > 0 && length > 0 ? Math.max(width / length, length / width) : 1;
  
  let shape: RoomShape;
  if (!isRectangularDimensions(project.dimensions)) {
    shape = 'irregular';
  } else if (aspectRatio < 1.2) {
    shape = 'square';
  } else if (aspectRatio > 2.0) {
    shape = width > length ? 'wide' : 'narrow';
  } else {
    shape = 'rectangular';
  }

  const tileWidth = project.tileConfig?.tileWidth || project.tileConfig?.width || 0.3;
  const tileLength = project.tileConfig?.tileHeight || project.tileConfig?.length || 0.3;
  const tileArea = tileWidth * tileLength;
  
  let tileSizeCategory: 'small' | 'medium' | 'large';
  if (tileArea < 0.04) {
    tileSizeCategory = 'small';
  } else if (tileArea < 0.09) {
    tileSizeCategory = 'medium';
  } else {
    tileSizeCategory = 'large';
  }

  let roomSizeCategory: 'small' | 'medium' | 'large';
  if (area < 10) {
    roomSizeCategory = 'small';
  } else if (area < 30) {
    roomSizeCategory = 'medium';
  } else {
    roomSizeCategory = 'large';
  }

  return {
    shape,
    area,
    aspectRatio,
    tileArea,
    tileSizeCategory,
    roomSizeCategory
  };
}

function evaluatePatterns(
  project: ProjectData,
  roomAnalysis: RoomAnalysis,
  userSkillLevel: DifficultyRating
): PatternScore[] {
  const patterns: TilePattern[] = ['grid', 'brick', 'herringbone', 'diagonal', 'basketweave'];
  const scores: PatternScore[] = [];

  for (const pattern of patterns) {
    const { score, difficulty, wasteFactor } = calculatePatternScore(
      pattern,
      roomAnalysis,
      project,
      userSkillLevel
    );
    
    scores.push({
      pattern,
      score,
      wasteFactor,
      difficulty
    });
  }

  return scores;
}

function calculatePatternScore(
  pattern: TilePattern,
  roomAnalysis: RoomAnalysis,
  project: ProjectData,
  userSkillLevel: DifficultyRating
): { score: number; difficulty: DifficultyRating; wasteFactor: number } {
  let score = 0;
  const difficulty = getPatternDifficulty(pattern);
  
  const groutWidth = project.tileConfig?.groutWidth || 0.003;
  const isWideGrout = groutWidth > 0.005;

  if (userSkillLevel === 'Beginner') {
    if (pattern === 'grid') score += 30;
    if (pattern === 'brick') score += 20;
    score -= getSkillLevelDifference(userSkillLevel, difficulty) * 5;
  } else if (userSkillLevel === 'Intermediate') {
    if (pattern === 'brick') score += 25;
    if (pattern === 'diagonal') score += 15;
    if (pattern === 'grid') score += 20;
  } else if (userSkillLevel === 'Advanced') {
    if (pattern === 'herringbone') score += 25;
    if (pattern === 'diagonal') score += 20;
    if (pattern === 'basketweave') score += 15;
  } else if (userSkillLevel === 'Expert') {
    if (pattern === 'herringbone') score += 30;
    if (pattern === 'basketweave') score += 20;
    score += 10;
  }

  if (roomAnalysis.shape === 'small' || roomAnalysis.roomSizeCategory === 'small') {
    if (pattern === 'grid') score += 25;
    if (pattern === 'brick') score += 15;
    if (pattern === 'herringbone') score -= 10;
    if (pattern === 'diagonal') score -= 15;
  }

  if (roomAnalysis.shape === 'square' || roomAnalysis.aspectRatio < 1.2) {
    if (pattern === 'grid') score += 20;
    if (pattern === 'basketweave') score += 20;
    if (pattern === 'brick') score += 15;
  }

  if (roomAnalysis.shape === 'wide') {
    if (pattern === 'diagonal') score += 20;
    if (pattern === 'herringbone') score += 15;
    if (pattern === 'grid') score += 5;
  }

  if (roomAnalysis.shape === 'narrow') {
    if (pattern === 'brick') score += 20;
    if (pattern === 'herringbone') score += 15;
    if (pattern === 'diagonal') score -= 10;
  }

  if (roomAnalysis.shape === 'irregular') {
    if (pattern === 'grid') score += 20;
    if (pattern === 'brick') score += 10;
    if (pattern === 'diagonal') score -= 15;
    if (pattern === 'herringbone') score -= 20;
  }

  const tileWidth = project.tileConfig?.tileWidth || project.tileConfig?.width || 0.3;
  const tileLength = project.tileConfig?.tileHeight || project.tileConfig?.length || 0.3;
  const isRectangularTile = Math.abs(tileWidth - tileLength) > 0.01;

  if (isRectangularTile) {
    if (pattern === 'brick') score += 25;
    if (pattern === 'herringbone') score += 20;
    if (pattern === 'grid') score += 5;
  }

  if (roomAnalysis.tileSizeCategory === 'small') {
    if (pattern === 'grid') score += 15;
    if (pattern === 'herringbone') score -= 10;
  }

  if (roomAnalysis.tileSizeCategory === 'large') {
    if (pattern === 'herringbone') score += 15;
    if (pattern === 'diagonal') score += 10;
    if (pattern === 'grid') score -= 5;
  }

  if (isWideGrout) {
    if (pattern === 'grid') score += 15;
    if (pattern === 'brick') score += 10;
    if (pattern === 'herringbone') score -= 5;
  }

  const wasteFactor = calculateBaseWasteFactor(pattern, roomAnalysis);
  score += (1 - wasteFactor) * 10;

  if (score < 0) score = 0;
  if (score > 100) score = 100;

  return { score, difficulty, wasteFactor };
}

function getPatternDifficulty(pattern: TilePattern): DifficultyRating {
  const difficultyMap: Record<TilePattern, DifficultyRating> = {
    grid: 'Beginner',
    brick: 'Intermediate',
    diagonal: 'Intermediate',
    basketweave: 'Advanced',
    herringbone: 'Advanced'
  };
  return difficultyMap[pattern];
}

function getSkillLevelDifference(
  userLevel: DifficultyRating,
  patternLevel: DifficultyRating
): number {
  const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const userIndex = levels.indexOf(userLevel);
  const patternIndex = levels.indexOf(patternLevel);
  return Math.abs(userIndex - patternIndex);
}

function calculateBaseWasteFactor(
  pattern: TilePattern,
  roomAnalysis: RoomAnalysis
): number {
  const baseWaste: Record<TilePattern, number> = {
    grid: 0.05,
    brick: 0.08,
    diagonal: 0.12,
    herringbone: 0.15,
    basketweave: 0.18
  };

  let wasteFactor = baseWaste[pattern];

  if (roomAnalysis.shape === 'irregular') {
    wasteFactor *= 1.3;
  }

  if (roomAnalysis.shape === 'small' || roomAnalysis.roomSizeCategory === 'small') {
    wasteFactor *= 1.2;
  }

  return wasteFactor;
}

function calculateWasteFactors(project: ProjectData): Record<TilePattern, number> {
  const roomAnalysis = analyzeRoom(project);
  
  return {
    grid: calculateBaseWasteFactor('grid', roomAnalysis),
    brick: calculateBaseWasteFactor('brick', roomAnalysis),
    diagonal: calculateBaseWasteFactor('diagonal', roomAnalysis),
    herringbone: calculateBaseWasteFactor('herringbone', roomAnalysis),
    basketweave: calculateBaseWasteFactor('basketweave', roomAnalysis)
  };
}

function createRecommendation(
  patternScore: PatternScore,
  project: ProjectData,
  layoutResult: any,
  wasteFactor: number,
  allScores: PatternScore[]
): PatternRecommendation {
  const roomAnalysis = analyzeRoom(project);
  const reason = generateReason(patternScore.pattern, roomAnalysis, project.tileConfig);
  
  const maxWaste = Math.max(...allScores.map(s => s.wasteFactor));
  const wasteSavings = Math.max(0, (maxWaste - wasteFactor) * 100);
  
  const estimatedTiles = Math.ceil(
    layoutResult.totalTiles * (1 + wasteFactor)
  );

  let confidence: ConfidenceLevel;
  if (patternScore.score >= 70) {
    confidence = 'High';
  } else if (patternScore.score >= 50) {
    confidence = 'Medium';
  } else {
    confidence = 'Low';
  }

  return {
    pattern: patternScore.pattern,
    confidence,
    difficulty: patternScore.difficulty,
    wasteFactor,
    reason,
    wasteSavings: Math.round(wasteSavings),
    estimatedTiles
  };
}

function generateReason(
  pattern: TilePattern,
  roomAnalysis: RoomAnalysis,
  tileConfig?: any
): string {
  const reasons: string[] = [];

  if (pattern === 'grid') {
    if (roomAnalysis.roomSizeCategory === 'small') {
      reasons.push('perfect for small rooms with minimal waste');
    }
    if (roomAnalysis.shape === 'square') {
      reasons.push('accentuates square proportions');
    }
    if (roomAnalysis.shape === 'irregular') {
      reasons.push('easiest to adapt to complex shapes');
    }
    reasons.push('simplest to install with professional results');
  }

  if (pattern === 'brick') {
    const tileWidth = tileConfig?.tileWidth || tileConfig?.width || 0.3;
    const tileLength = tileConfig?.tileHeight || tileConfig?.length || 0.3;
    const isRectangularTile = Math.abs(tileWidth - tileLength) > 0.01;
    
    if (isRectangularTile) {
      reasons.push('ideal for rectangular tiles');
    }
    if (roomAnalysis.shape === 'narrow') {
      reasons.push('visually elongates narrow spaces');
    }
    if (roomAnalysis.shape === 'wide') {
      reasons.push('adds visual interest to wide rooms');
    }
    reasons.push('classic look that never goes out of style');
  }

  if (pattern === 'diagonal') {
    if (roomAnalysis.shape === 'wide') {
      reasons.push('creates dynamic visual flow in wide rooms');
    }
    if (roomAnalysis.tileSizeCategory === 'large') {
      reasons.push('balances large tiles beautifully');
    }
    reasons.push('makes rooms feel larger and more spacious');
  }

  if (pattern === 'herringbone') {
    const tileWidth = tileConfig?.tileWidth || tileConfig?.width || 0.3;
    const tileLength = tileConfig?.tileHeight || tileConfig?.length || 0.3;
    const isRectangularTile = Math.abs(tileWidth - tileLength) > 0.01;
    
    if (isRectangularTile) {
      reasons.push('showcases rectangular tiles with elegance');
    }
    if (roomAnalysis.roomSizeCategory === 'large') {
      reasons.push('stunning in large spaces as a focal point');
    }
    reasons.push('sophisticated pattern for high-end installations');
  }

  if (pattern === 'basketweave') {
    if (roomAnalysis.shape === 'square') {
      reasons.push('complements square room geometry');
    }
    if (roomAnalysis.tileSizeCategory === 'medium') {
      reasons.push('works well with medium-sized tiles');
    }
    reasons.push('unique texture and depth to space');
  }

  if (reasons.length === 0) {
    reasons.push('versatile choice for your space');
  }

  const selectedReasons = reasons.slice(0, 2);
  return selectedReasons.join(', ').charAt(0).toUpperCase() + 
         selectedReasons.join(', ').slice(1);
}

export function getPatternDisplayName(pattern: TilePattern): string {
  const names: Record<TilePattern, string> = {
    grid: 'Straight Grid',
    brick: 'Brick Offset',
    herringbone: 'Herringbone',
    diagonal: 'Diagonal',
    basketweave: 'Basketweave'
  };
  return names[pattern];
}

export function getPatternIcon(pattern: TilePattern): string {
  const icons: Record<TilePattern, string> = {
    grid: 'grid-outline',
    brick: 'reorder-three-outline',
    herringbone: 'chevron-up-outline',
    diagonal: 'diamond-outline',
    basketweave: 'apps-outline'
  };
  return icons[pattern];
}
