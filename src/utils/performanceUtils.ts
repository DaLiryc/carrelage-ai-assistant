import { Platform, AppState, AppStateStatus } from 'react-native';

export interface PerformanceMetrics {
  renderTime: number;
  elementCount: number;
  memoryUsage?: number;
  isLargeLayout: boolean;
  platformOptimizations: string[];
}

let appState = AppState.currentState;

AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
  appState = nextAppState;
});

export const getIsLargeLayout = (tileCount: number): boolean => {
  const thresholds = Platform.select({
    ios: 200,
    android: 150,
    web: 500,
    default: 200,
  });
  return tileCount > (thresholds || 200);
};

export const shouldUseVirtualization = (elementCount: number): boolean => {
  const thresholds = Platform.select({
    ios: 300,
    android: 200,
    web: 1000,
    default: 300,
  });
  return elementCount > (thresholds || 300);
};

export const getProgressiveBatchSize = (totalElements: number, index: number): number => {
  const isMobile = Platform.OS !== 'web';
  const batchSize = isMobile ? 50 : 100;

  if (index === 0) {
    return Math.min(batchSize, totalElements);
  }

  const progress = index / totalElements;
  if (progress < 0.3) {
    return batchSize;
  } else if (progress < 0.7) {
    return batchSize * 1.5;
  } else {
    return batchSize * 2;
  }
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

export const measureRender = <T>(fn: () => T, metricsKey?: string): { result: T; duration: number } => {
  const start = performance.now();
  const result = fn();
  const duration = performance.now() - start;

  if (__DEV__ && metricsKey) {
    console.log(`[Performance] ${metricsKey}: ${duration.toFixed(2)}ms`);
  }

  return { result, duration };
};

export const scheduleRender = (callback: () => void, priority: 'high' | 'normal' | 'low' = 'normal') => {
  const delay = Platform.select({
    ios: priority === 'high' ? 0 : priority === 'normal' ? 16 : 32,
    android: priority === 'high' ? 0 : priority === 'normal' ? 16 : 32,
    web: priority === 'high' ? 0 : priority === 'normal' ? 8 : 16,
    default: 16,
  });

  setTimeout(() => {
    requestAnimationFrame(callback);
  }, delay || 16);
};

export const createBatchedRenderer = (
  items: any[],
  batchSize: number = 50,
  onBatchComplete?: (processed: number, total: number) => void
) => {
  let currentIndex = 0;
  const total = items.length;
  let isCancelled = false;

  const processBatch = async (): Promise<void> => {
    if (isCancelled || currentIndex >= total) {
      if (onBatchComplete) {
        onBatchComplete(currentIndex, total);
      }
      return;
    }

    const batchStart = currentIndex;
    const batchEnd = Math.min(currentIndex + batchSize, total);

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        for (let i = batchStart; i < batchEnd; i++) {
          if (isCancelled) break;
          items[i]();
        }
        resolve();
      });
    });

    currentIndex = batchEnd;

    if (onBatchComplete) {
      onBatchComplete(currentIndex, total);
    }

    if (currentIndex < total && !isCancelled) {
      await processBatch();
    }
  };

  return {
    start: () => processBatch(),
    cancel: () => {
      isCancelled = true;
    },
    getProgress: () => currentIndex / total,
  };
};

export const checkMemoryWarning = (currentElementCount: number): boolean => {
  const thresholds = Platform.select({
    ios: 5000,
    android: 3000,
    web: 10000,
    default: 3000,
  });

  return currentElementCount > (thresholds || 3000);
};

export const getPlatformOptimizations = (tileCount: number): string[] => {
  const optimizations: string[] = [];

  if (Platform.OS === 'ios') {
    optimizations.push('native-svg-rendering');
    if (tileCount > 100) {
      optimizations.push('useNativeDriver');
    }
    if (tileCount > 500) {
      optimizations.push('incremental-rendering');
    }
  } else if (Platform.OS === 'android') {
    optimizations.push('optimized-svg');
    if (tileCount > 100) {
      optimizations.push('flatlist-rendering');
    }
    if (tileCount > 500) {
      optimizations.push('memory-management');
    }
  } else {
    optimizations.push('web-canvas-optimization');
  }

  return optimizations;
};

export const calculatePerformanceMetrics = (
  renderTime: number,
  elementCount: number
): PerformanceMetrics => {
  const isLargeLayout = getIsLargeLayout(elementCount);
  const platformOptimizations = getPlatformOptimizations(elementCount);

  return {
    renderTime,
    elementCount,
    memoryUsage: Platform.OS === 'web' ? undefined : elementCount * 0.5,
    isLargeLayout,
    platformOptimizations,
  };
};

export const shouldUseProgressiveRendering = (elementCount: number): boolean => {
  const thresholds = Platform.select({
    ios: 100,
    android: 80,
    web: 200,
    default: 100,
  });

  return elementCount > (thresholds || 100) && appState === 'active';
};
