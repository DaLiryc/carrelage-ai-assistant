import { Platform } from 'react-native';

interface LayoutCacheEntry {
  roomWidth: number;
  roomLength: number;
  tileWidth: number;
  tileHeight: number;
  groutWidth: number;
  containerWidth: number;
  containerHeight: number;
  result: {
    widthLayout: any;
    lengthLayout: any;
    scale: number;
    scaledTileWidth: number;
    scaledTileHeight: number;
    scaledGroutWidth: number;
    scaledRoomWidth: number;
    scaledRoomLength: number;
    roomXOffset: number;
    roomYOffset: number;
  };
  timestamp: number;
}

class RoomLayoutCache {
  private cache: Map<string, LayoutCacheEntry> = new Map();
  private maxSize: number;
  private defaultTTL: number;

  constructor(maxSize: number = 50, defaultTTL: number = 30000) {
    this.maxSize = maxSize;
    this.defaultTTL = defaultTTL;
  }

  private generateKey(
    roomWidth: number,
    roomLength: number,
    tileWidth: number,
    tileHeight: number,
    groutWidth: number,
    containerWidth: number,
    containerHeight: number
  ): string {
    return `${roomWidth}-${roomLength}-${tileWidth}-${tileHeight}-${groutWidth}-${containerWidth}-${containerHeight}`;
  }

  get(
    roomWidth: number,
    roomLength: number,
    tileWidth: number,
    tileHeight: number,
    groutWidth: number,
    containerWidth: number,
    containerHeight: number
  ): LayoutCacheEntry['result'] | null {
    const key = this.generateKey(
      roomWidth,
      roomLength,
      tileWidth,
      tileHeight,
      groutWidth,
      containerWidth,
      containerHeight
    );
    const entry = this.cache.get(key);

    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > this.defaultTTL) {
      this.cache.delete(key);
      return null;
    }

    return entry.result;
  }

  set(
    roomWidth: number,
    roomLength: number,
    tileWidth: number,
    tileHeight: number,
    groutWidth: number,
    containerWidth: number,
    containerHeight: number,
    result: LayoutCacheEntry['result']
  ): void {
    const key = this.generateKey(
      roomWidth,
      roomLength,
      tileWidth,
      tileHeight,
      groutWidth,
      containerWidth,
      containerHeight
    );

    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      roomWidth,
      roomLength,
      tileWidth,
      tileHeight,
      groutWidth,
      containerWidth,
      containerHeight,
      result,
      timestamp: Date.now(),
    });
  }

  clear(): void {
    this.cache.clear();
  }

  getSize(): number {
    return this.cache.size;
  }
}

const platformMaxSize = Platform.select({
  ios: 30,
  android: 20,
  web: 100,
  default: 50,
});

const platformTTL = Platform.select({
  ios: 60000,
  android: 45000,
  web: 120000,
  default: 30000,
});

export const layoutCache = new RoomLayoutCache(platformMaxSize || 50, platformTTL || 30000);
