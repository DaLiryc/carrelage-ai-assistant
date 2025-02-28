import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { logDebug } from './SimpleDebug';

interface RenderDiagnosticsProps {
  enabled?: boolean;
}

/**
 * A component that monitors and displays rendering diagnostics
 * Useful for debugging rendering issues in web apps
 */
export const RenderDiagnostics: React.FC<RenderDiagnosticsProps> = ({ enabled = true }) => {
  const [visible, setVisible] = useState(false);
  const [metrics, setMetrics] = useState({
    fps: 0,
    memory: 0,
    renders: 0,
    errors: 0,
    warnings: 0,
  });
  
  // Skip if not enabled or not in development
  if (!enabled || process.env.NODE_ENV !== 'development' || Platform.OS !== 'web') {
    return null;
  }
  
  // Update metrics periodically
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let frameId: number;
    
    const updateMetrics = () => {
      const now = performance.now();
      const delta = now - lastTime;
      
      if (delta >= 1000) {
        // Calculate FPS
        const fps = Math.round((frameCount * 1000) / delta);
        
        // Get memory usage if available
        let memory = 0;
        if (performance && (performance as any).memory) {
          memory = Math.round(((performance as any).memory.usedJSHeapSize / 1048576));
        }
        
        // Update metrics
        setMetrics(prev => ({
          ...prev,
          fps,
          memory,
          renders: prev.renders + 1,
        }));
        
        // Reset counters
        frameCount = 0;
        lastTime = now;
      }
      
      frameCount++;
      frameId = requestAnimationFrame(updateMetrics);
    };
    
    // Start monitoring
    frameId = requestAnimationFrame(updateMetrics);
    
    // Log diagnostic info
    logDebug('[RenderDiagnostics] Monitoring started');
    
    // Count errors and warnings
    const originalConsoleError = console.error;
    const originalConsoleWarn = console.warn;
    
    console.error = (...args) => {
      setMetrics(prev => ({ ...prev, errors: prev.errors + 1 }));
      originalConsoleError.apply(console, args);
    };
    
    console.warn = (...args) => {
      setMetrics(prev => ({ ...prev, warnings: prev.warnings + 1 }));
      originalConsoleWarn.apply(console, args);
    };
    
    return () => {
      // Clean up
      cancelAnimationFrame(frameId);
      console.error = originalConsoleError;
      console.warn = originalConsoleWarn;
      logDebug('[RenderDiagnostics] Monitoring stopped');
    };
  }, []);
  
  if (!visible) {
    return (
      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => setVisible(true)}
      >
        <Text style={styles.toggleButtonText}>📊</Text>
      </TouchableOpacity>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Render Diagnostics</Text>
        <TouchableOpacity onPress={() => setVisible(false)}>
          <Text style={styles.closeButton}>×</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.metricsContainer}>
        <Text style={styles.metric}>FPS: {metrics.fps}</Text>
        {metrics.memory > 0 && (
          <Text style={styles.metric}>Memory: {metrics.memory} MB</Text>
        )}
        <Text style={styles.metric}>Renders: {metrics.renders}</Text>
        <Text style={styles.metric}>Errors: {metrics.errors}</Text>
        <Text style={styles.metric}>Warnings: {metrics.warnings}</Text>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => {
            if (typeof window !== 'undefined') {
              logDebug('[RenderDiagnostics] Forcing page reload');
              window.location.reload();
            }
          }}
        >
          <Text style={styles.actionButtonText}>Reload Page</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => {
            logDebug('[RenderDiagnostics] Clearing local storage');
            localStorage.clear();
            if (typeof window !== 'undefined') {
              window.location.reload();
            }
          }}
        >
          <Text style={styles.actionButtonText}>Clear Storage & Reload</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'fixed',
    top: 10,
    right: 10,
    width: 220,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    padding: 10,
    zIndex: 9999,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  closeButton: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  metricsContainer: {
    marginBottom: 10,
  },
  metric: {
    color: '#fff',
    fontSize: 12,
    marginBottom: 5,
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'monospace',
  },
  actions: {
    flexDirection: 'column',
    gap: 5,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    padding: 8,
    borderRadius: 4,
    alignItems: 'center',
    marginBottom: 5,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  toggleButton: {
    position: 'fixed',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  toggleButtonText: {
    color: '#fff',
    fontSize: 16,
  },
}); 