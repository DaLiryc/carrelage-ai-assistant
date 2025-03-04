import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { getAuthDebugInfo, clearAuthDebugInfo, runDiagnostics } from '../../utils/DebugHelper';

interface DebugPanelProps {
  visible?: boolean;
  onClose?: () => void;
}

/**
 * Debug Panel Component
 * 
 * Displays debug information for troubleshooting
 */
const DebugPanel: React.FC<DebugPanelProps> = ({ visible = true, onClose }) => {
  const [debugInfo, setDebugInfo] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<boolean>(false);

  // Load debug info
  const loadDebugInfo = async () => {
    const info = await getAuthDebugInfo();
    setDebugInfo(info);
  };

  // Clear debug info
  const handleClearDebugInfo = async () => {
    await clearAuthDebugInfo();
    setDebugInfo([]);
  };

  // Run diagnostics
  const handleRunDiagnostics = async () => {
    await runDiagnostics();
    loadDebugInfo();
  };

  // Load debug info on mount and when visible changes
  useEffect(() => {
    if (visible) {
      loadDebugInfo();
    }
  }, [visible]);

  // If not visible, don't render
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Debug Panel</Text>
        <TouchableOpacity onPress={() => setExpanded(!expanded)} style={styles.expandButton}>
          <Text style={styles.expandButtonText}>{expanded ? 'Collapse' : 'Expand'}</Text>
        </TouchableOpacity>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>
        )}
      </View>

      {expanded && (
        <>
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={loadDebugInfo} style={styles.button}>
              <Text style={styles.buttonText}>Refresh</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleRunDiagnostics} style={styles.button}>
              <Text style={styles.buttonText}>Run Diagnostics</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleClearDebugInfo} style={[styles.button, styles.clearButton]}>
              <Text style={styles.buttonText}>Clear</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollView}>
            <Text style={styles.sectionTitle}>Platform: {Platform.OS}</Text>
            
            {debugInfo.length > 0 ? (
              debugInfo.map((item, index) => (
                <View key={index} style={styles.debugItem}>
                  <Text style={styles.timestamp}>{item.timestamp}</Text>
                  <Text style={styles.event}>{item.event}</Text>
                  <Text style={styles.debugText}>{JSON.stringify(item, null, 2)}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.noDataText}>No debug information available</Text>
            )}
          </ScrollView>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderTopWidth: 1,
    borderTopColor: '#444',
    maxHeight: 400,
    zIndex: 9999,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  title: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  expandButton: {
    padding: 4,
  },
  expandButtonText: {
    color: '#4caf50',
    fontSize: 14,
  },
  closeButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f44336',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  button: {
    backgroundColor: '#2196f3',
    padding: 6,
    borderRadius: 4,
    marginRight: 8,
  },
  clearButton: {
    backgroundColor: '#f44336',
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
  },
  scrollView: {
    maxHeight: 300,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    padding: 8,
    backgroundColor: '#333',
  },
  debugItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  timestamp: {
    color: '#aaa',
    fontSize: 12,
    marginBottom: 4,
  },
  event: {
    color: '#4caf50',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  debugText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  noDataText: {
    color: '#aaa',
    fontSize: 14,
    padding: 16,
    textAlign: 'center',
  },
});

export default DebugPanel; 