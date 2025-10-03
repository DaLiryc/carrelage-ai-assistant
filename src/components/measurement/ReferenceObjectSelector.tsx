import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, PanResponder, Dimensions } from 'react-native';
import Svg, { Line } from 'react-native-svg';

interface ReferenceObjectSelectorProps {
  imageUri: string;
  onMeasurementComplete: (pixelLength: number, referenceLength?: number) => void;
  onCancel: () => void;
  enableCalibrationMode?: boolean;
  knownReferenceLength?: number;
}

const ReferenceObjectSelector: React.FC<ReferenceObjectSelectorProps> = ({
  imageUri,
  onMeasurementComplete,
  onCancel
}) => {
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [endPoint, setEndPoint] = useState<{ x: number; y: number } | null>(null);
  const [measuring, setMeasuring] = useState(false);
  const { width } = Dimensions.get('window');
  const imageHeight = width * 1.5; // Aspect ratio for the image container
  
  // Create a pan responder for drawing the measurement line
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        
        if (!startPoint) {
          // First point
          setStartPoint({ x: locationX, y: locationY });
          setMeasuring(true);
        }
      },
      onPanResponderMove: (evt) => {
        if (measuring && startPoint) {
          const { locationX, locationY } = evt.nativeEvent;
          setEndPoint({ x: locationX, y: locationY });
        }
      },
      onPanResponderRelease: () => {
        if (measuring && startPoint && endPoint) {
          setMeasuring(false);
          
          // Calculate the length of the line in pixels
          const pixelLength = calculateDistance(startPoint, endPoint);
          
          // Pass the measurement back to the parent component
          onMeasurementComplete(pixelLength);
        }
      }
    })
  ).current;
  
  const calculateDistance = (point1: { x: number; y: number }, point2: { x: number; y: number }): number => {
    const dx = point2.x - point1.x;
    const dy = point2.y - point1.y;
    return Math.sqrt(dx * dx + dy * dy);
  };
  
  const resetMeasurement = () => {
    setStartPoint(null);
    setEndPoint(null);
    setMeasuring(false);
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Measure Reference Object</Text>
      
      <Text style={styles.instructions}>
        Tap and drag to measure a known object in the image (e.g., a door, standard tile, etc.)
      </Text>
      
      <View style={[styles.imageContainer, { width, height: imageHeight }]} {...panResponder.panHandlers}>
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          resizeMode="contain"
        />
        
        {(startPoint || endPoint) && (
          <Svg style={StyleSheet.absoluteFill}>
            {startPoint && endPoint && (
              <Line
                x1={startPoint.x}
                y1={startPoint.y}
                x2={endPoint.x}
                y2={endPoint.y}
                stroke="#FF9800"
                strokeWidth="3"
              />
            )}
          </Svg>
        )}
      </View>
      
      {startPoint && endPoint && !measuring && (
        <View style={styles.measurementInfo}>
          <Text style={styles.measurementText}>
            Measured: {calculateDistance(startPoint, endPoint).toFixed(2)} pixels
          </Text>
        </View>
      )}
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={onCancel}>
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
        
        {startPoint && endPoint && !measuring && (
          <>
            <TouchableOpacity style={styles.button} onPress={resetMeasurement}>
              <Text style={styles.buttonText}>Remeasure</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.confirmButton]}
              onPress={() => onMeasurementComplete(calculateDistance(startPoint, endPoint))}
            >
              <Text style={styles.buttonText}>Confirm</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
    textAlign: 'center',
  },
  instructions: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  imageContainer: {
    backgroundColor: '#000',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  measurementInfo: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  measurementText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ReferenceObjectSelector; 