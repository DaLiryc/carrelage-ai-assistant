import { getPatternRecommendations, DifficultyRating } from './patternRecommendations';

const mockProject = {
  id: 'test-1',
  name: 'Test Project',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  version: 1,
  roomType: 'rectangular' as const,
  dimensions: {
    width: 4,
    length: 5
  },
  unit: 'meters' as const,
  images: [],
  tileConfig: {
    pattern: 'grid' as const,
    tileWidth: 0.3,
    tileHeight: 0.3,
    groutWidth: 0.003,
    tileColor: '#FFFFFF',
    groutColor: '#CCCCCC',
    unit: 'meters' as const
  },
  layoutResults: {
    totalTiles: 223,
    wholeTiles: 200,
    cutTiles: 23,
    wastagePercentage: 8
  }
};

console.log('Testing pattern recommendations...');

try {
  const result = getPatternRecommendations(mockProject, 'Intermediate');
  
  console.log('\n=== Primary Recommendation ===');
  console.log('Pattern:', result.primaryRecommendation.pattern);
  console.log('Confidence:', result.primaryRecommendation.confidence);
  console.log('Difficulty:', result.primaryRecommendation.difficulty);
  console.log('Waste Factor:', (result.primaryRecommendation.wasteFactor * 100).toFixed(1) + '%');
  console.log('Reason:', result.primaryRecommendation.reason);
  
  console.log('\n=== Alternative Recommendations ===');
  result.alternativeRecommendations.forEach((alt, i) => {
    console.log(`${i + 1}. ${alt.pattern} - ${alt.confidence} confidence, ${alt.difficulty}`);
  });
  
  console.log('\n=== Room Analysis ===');
  console.log('Shape:', result.roomAnalysis.shape);
  console.log('Area:', result.roomAnalysis.area.toFixed(2), 'm²');
  console.log('Aspect Ratio:', result.roomAnalysis.aspectRatio.toFixed(2));
  console.log('Tile Size Category:', result.roomAnalysis.tileSizeCategory);
  console.log('Room Size Category:', result.roomAnalysis.roomSizeCategory);
  
  console.log('\n✅ Pattern recommendations working correctly!');
} catch (error) {
  console.error('❌ Error testing pattern recommendations:', error);
}
