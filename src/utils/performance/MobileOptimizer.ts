/**
 * MobileOptimizer.ts
 * Performance optimization utilities for mobile devices
 */

import { Platform } from 'react-native';

export interface PerformanceConfig {
  maxRenderTiles: number;
  enableVirtualization: boolean;
  reduceQualityOnLowEnd: boolean;
  memoryLimitMB: number;
  targetFPS: number;
}

export interface DevicePerformance {
  isLowEnd: boolean;
  maxTextureSize: number;
  availableMemory: number;
  screenDensity: number;
  refreshRate: number;
}

/**
 * Detect device performance characteristics
 */
export function detectDevicePerformance(): DevicePerformance {
  // Use a simple heuristic approach for device detection
  const screenDensity = Platform.OS === 'ios' ? 2 : 2; // Default values
  const refreshRate = 60; // Default, would need native module for actual rate

  // Simple heuristic for low-end device detection based on platform
  const isLowEnd = Platform.OS === 'android';

  return {
    isLowEnd,
    maxTextureSize: isLowEnd ? 1024 : 2048,
    availableMemory: isLowEnd ? 100 : 200, // Estimated in MB
    screenDensity,
    refreshRate
  };
}

/**
 * Get optimized performance configuration based on device
 */
export function getOptimizedConfig(): PerformanceConfig {
  const device = detectDevicePerformance();

  return {
    maxRenderTiles: device.isLowEnd ? 50 : 200,
    enableVirtualization: device.isLowEnd,
    reduceQualityOnLowEnd: device.isLowEnd,
    memoryLimitMB: device.availableMemory,
    targetFPS: device.refreshRate
  };
}

/**
 * Memory management utilities
 */
export class MemoryManager {
  private static instance: MemoryManager;
  private memoryUsage: number = 0;
  private warningThreshold: number = 80; // Percentage

  static getInstance(): MemoryManager {
    if (!MemoryManager.instance) {
      MemoryManager.instance = new MemoryManager();
    }
    return MemoryManager.instance;
  }

  setWarningThreshold(threshold: number) {
    this.warningThreshold = threshold;
  }

  updateMemoryUsage(usageMB: number) {
    this.memoryUsage = usageMB;

    if (this.memoryUsage > this.warningThreshold) {
      this.triggerMemoryCleanup();
    }
  }

  private triggerMemoryCleanup() {
    // Force garbage collection if available
    if (global.gc && typeof global.gc === 'function') {
      global.gc();
    }

    // Clear any cached data
    this.clearCaches();
  }

  private clearCaches() {
    // Implementation would clear various caches
    console.log('Memory cleanup triggered');
  }

  getMemoryUsage(): number {
    return this.memoryUsage;
  }
}

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
  private frameCount: number = 0;
  private lastFrameTime: number = 0;
  private fps: number = 60;
  private frameTimes: number[] = [];

  startMonitoring() {
    this.lastFrameTime = performance.now();
  }

  recordFrame() {
    const now = performance.now();
    const frameTime = now - this.lastFrameTime;

    this.frameTimes.push(frameTime);
    this.frameCount++;

    // Keep only last 60 frames for FPS calculation
    if (this.frameTimes.length > 60) {
      this.frameTimes.shift();
    }

    // Update FPS every 10 frames
    if (this.frameCount % 10 === 0) {
      const averageFrameTime = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
      this.fps = 1000 / averageFrameTime;
    }

    this.lastFrameTime = now;
  }

  getFPS(): number {
    return Math.round(this.fps);
  }

  getAverageFrameTime(): number {
    if (this.frameTimes.length === 0) return 0;
    return this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
  }

  isPerformanceGood(): boolean {
    return this.fps >= 50; // Target 50+ FPS for smooth experience
  }
}

/**
 * Layout optimization utilities
 */
export function optimizeLayoutForPerformance(
  tileCount: number,
  devicePerformance: DevicePerformance
): {
  renderBatchSize: number;
  useVirtualization: boolean;
  simplifyRendering: boolean;
} {
  const isLargeLayout = tileCount > 100;
  const isLowEndDevice = devicePerformance.isLowEnd;

  return {
    renderBatchSize: isLowEndDevice ? 10 : 25,
    useVirtualization: isLargeLayout || isLowEndDevice,
    simplifyRendering: isLowEndDevice && isLargeLayout
  };
}

/**
 * Image optimization utilities
 */
export function getOptimizedImageSize(
  originalWidth: number,
  originalHeight: number,
  maxDimension: number
): { width: number; height: number } {
  const aspectRatio = originalWidth / originalHeight;

  if (originalWidth > originalHeight) {
    return {
      width: Math.min(originalWidth, maxDimension),
      height: Math.min(originalWidth, maxDimension) / aspectRatio
    };
  } else {
    return {
      width: Math.min(originalHeight, maxDimension) * aspectRatio,
      height: Math.min(originalHeight, maxDimension)
    };
  }
}

/**
 * Debounce utility for performance-critical operations
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate?: boolean
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };

    const callNow = immediate && !timeout;

    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(later, wait);

    if (callNow) func(...args);
  };
}

/**
 * Throttle utility for real-time operations
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}