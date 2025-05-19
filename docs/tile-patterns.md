# Tile Patterns Implementation

This document describes the implementation of different tile patterns in the Tile Cutting Guide app.

## Supported Patterns

The app currently supports the following tile patterns:

1. **Grid (Straight)**
   - Traditional grid pattern with aligned tiles
   - Most common and simplest pattern
   - Best for beginners and large tiles
   - Minimal waste and easy installation

2. **Brick**
   - Offset pattern similar to brickwork
   - Each row is offset by half a tile width
   - Creates a staggered, dynamic look
   - Good for medium to large tiles
   - Moderate waste factor

3. **Herringbone**
   - Classic V-shaped pattern
   - Tiles are arranged at 90-degree angles
   - Creates a sophisticated, timeless look
   - Best for rectangular tiles
   - Higher waste factor due to complex cuts

4. **Diagonal**
   - Grid pattern rotated 45 degrees
   - Creates a dynamic, modern look
   - Works well with square tiles
   - Higher waste factor due to edge cuts
   - Requires precise measurements

5. **Basketweave**
   - Interwoven pattern resembling a basket
   - Pairs of tiles arranged horizontally and vertically
   - Creates a classic, textured look
   - Best for square tiles
   - Moderate waste factor

## Implementation Details

### TilePreview Component

The `TilePreview` component (`src/components/tile/TilePreview.tsx`) handles the visual representation of tile patterns. It supports both web and native platforms:

- **Web Implementation**: Uses HTML/CSS with flexbox for layout
- **Native Implementation**: Uses SVG for precise rendering
- Both implementations support all five patterns
- Handles dynamic scaling to fit the preview area
- Supports custom tile colors, sizes, and grout width

### Pattern Calculations

The `LayoutOptimizer` (`src/utils/calculations/LayoutOptimizer.ts`) handles the mathematical calculations for each pattern:

- Calculates optimal tile placement
- Determines cut locations and waste
- Handles both rectangular and irregular rooms
- Supports different starting positions
- Optimizes for minimal waste

### Material Calculations

The `MaterialCalculator` (`src/utils/calculations/MaterialCalculator.ts`) handles material estimates for each pattern:

- Calculates tile quantities
- Estimates grout requirements
- Determines spacer needs
- Accounts for pattern-specific waste factors
- Provides cost estimates

## Pattern-Specific Considerations

### Grid Pattern
- Simplest to calculate and install
- Minimal waste (typically 5-10%)
- Best for beginners
- Works with any tile shape

### Brick Pattern
- Moderate complexity
- Waste factor: 10-15%
- Good for medium to large tiles
- Creates visual interest without complexity

### Herringbone Pattern
- Complex calculations
- Waste factor: 15-20%
- Requires precise measurements
- Best for rectangular tiles
- Creates sophisticated look

### Diagonal Pattern
- Moderate complexity
- Waste factor: 15-20%
- Works well with square tiles
- Creates dynamic visual effect
- Requires careful edge planning

### Basketweave Pattern
- Moderate complexity
- Waste factor: 10-15%
- Best for square tiles
- Creates classic, textured look
- Requires careful alignment

## Future Improvements

1. **Pattern Enhancements**
   - Add more complex patterns (e.g., Versailles, Windmill)
   - Support mixed patterns
   - Add pattern rotation options
   - Implement pattern scaling

2. **Visualization Improvements**
   - Add 3D preview
   - Support pattern transitions
   - Add pattern comparison view
   - Implement pattern recommendations

3. **Calculation Improvements**
   - Optimize waste calculations
   - Add pattern-specific optimization
   - Support custom pattern rules
   - Improve edge case handling

4. **User Experience**
   - Add pattern tutorials
   - Implement pattern recommendations
   - Add pattern difficulty ratings
   - Provide installation tips

## References

- `src/components/tile/TilePreview.tsx`
- `src/utils/calculations/LayoutOptimizer.ts`
- `src/utils/calculations/MaterialCalculator.ts`
- `src/types/tileConfig.ts` 