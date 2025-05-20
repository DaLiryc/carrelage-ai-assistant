export type TilePattern = 'grid' | 'brick' | 'herringbone' | 'diagonal' | 'basketweave';

export enum TileUnit {
  CENTIMETERS = 'cm',
  INCHES = 'in',
}

export interface TileConfiguration {
  // Tile dimensions
  width: number;
  height: number;
  thickness: number;
  unit: TileUnit;
  
  // Appearance
  pattern: TilePattern;
  tileColor: string;
  groutColor: string;
  groutWidth: number;
  
  // Optional advanced settings
  offset?: number; // For brick pattern
  rotation?: number; // For diagonal/herringbone patterns
}

export interface TileValidationErrors {
  width?: string;
  height?: string;
  thickness?: string;
  groutWidth?: string;
  offset?: string;
  rotation?: string;
}

export interface PatternOption {
  value: TilePattern;
  label: string;
  description: string;
  icon: string; // Name of the icon to display
  previewImage?: string; // URL or require() for pattern preview
}

export const DEFAULT_TILE_CONFIG: TileConfiguration = {
  width: 30,
  height: 30,
  thickness: 8,
  unit: TileUnit.CENTIMETERS,
  pattern: 'grid',
  tileColor: '#FFFFFF',
  groutColor: '#CCCCCC',
  groutWidth: 3,
};

export const PATTERN_OPTIONS: PatternOption[] = [
  {
    value: 'grid',
    label: 'Straight',
    description: 'Traditional grid pattern with aligned tiles',
    icon: 'grid-outline',
  },
  {
    value: 'diagonal',
    label: 'Diagonal',
    description: '45-degree rotated grid pattern',
    icon: 'diamond-outline',
  },
  {
    value: 'herringbone',
    label: 'Herringbone',
    description: 'Classic V-shaped pattern',
    icon: 'chevron-up-outline',
  },
  {
    value: 'brick',
    label: 'Brick',
    description: 'Offset pattern similar to brickwork',
    icon: 'reorder-three-outline',
  },
  {
    value: 'basketweave',
    label: 'Basketweave',
    description: 'Interwoven pattern resembling a basket',
    icon: 'apps-outline',
  },
];

export interface TileConfig {
  pattern: TilePattern;
  tileColor: string;
  groutColor: string;
  tileWidth: string;
  tileHeight: string;
  groutWidth: string;
  wasteFactor?: number;
  staggerOffset?: number;
  orientation?: 'horizontal' | 'vertical';
} 