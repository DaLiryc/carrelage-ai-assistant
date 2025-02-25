import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, PanResponder, Dimensions, Alert } from 'react-native';
import Svg, { Polygon, Circle } from 'react-native-svg';

interface Point {
  x: number;
  y: number;
}

interface IrregularRoomEditorProps {
  onShapeUpdated: (points: Point[], area: number) => void;
  initialPoints?: Point[];
}

const IrregularRoomEditor: React.FC<IrregularRoomEditorProps> = ({ 
  onShapeUpdated,
  initialPoints = []
}) => {
  const [points, setPoints] = useState<Point[]>(initialPoints.length > 0 ? initialPoints : []);
  const [activePointIndex, setActivePointIndex] = useState<number | null>(null);
  const { width } = Dimensions.get('window');
  const height = width; // Square canvas
  const pointRadius = 12;
  
  // Create a pan responder for dragging points
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt, gestureState) => {
        const { locationX, locationY } = evt.nativeEvent;
        
        // Check if user tapped on an existing point
        const tappedPointIndex = points.findIndex(point => {
          const distance = Math.sqrt(
            Math.pow(point.x - locationX, 2) + 
            Math.pow(point.y - locationY, 2)
          );
          return distance < pointRadius * 1.5;
        });
        
        if (tappedPointIndex !== -1) {
          // User tapped on an existing point, set it as active for dragging
          setActivePointIndex(tappedPointIndex);
        } else if (points.length < 10) {
          // Add a new point if we haven't reached the maximum
          const newPoints = [...points, { x: locationX, y: locationY }];
          setPoints(newPoints);
          calculateArea(newPoints);
        } else {
          Alert.alert('Maximum Points', 'You can add up to 10 points for an irregular room.');
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        if (activePointIndex !== null) {
          const { moveX, moveY } = gestureState;
          const updatedPoints = [...points];
          
          // Constrain points to the canvas
          const x = Math.max(0, Math.min(moveX, width));
          const y = Math.max(0, Math.min(moveY, height));
          
          updatedPoints[activePointIndex] = { x, y };
          setPoints(updatedPoints);
        }
      },
      onPanResponderRelease: () => {
        if (activePointIndex !== null) {
          calculateArea(points);
          setActivePointIndex(null);
        }
      }
    })
  ).current;
  
  const calculateArea = (shapePoints: Point[]) => {
    if (shapePoints.length < 3) {
      // Need at least 3 points to form a polygon
      onShapeUpdated(shapePoints, 0);
      return;
    }
    
    // Calculate area using the Shoelace formula (Gauss's area formula)
    let area = 0;
    for (let i = 0; i < shapePoints.length; i++) {
      const j = (i + 1) % shapePoints.length;
      area += shapePoints[i].x * shapePoints[j].y;
      area -= shapePoints[j].x * shapePoints[i].y;
    }
    area = Math.abs(area) / 2;
    
    // Convert pixel area to real-world area (this would need calibration in a real app)
    // For now, we'll just pass the pixel area
    onShapeUpdated(shapePoints, area);
  };
  
  const resetShape = () => {
    setPoints([]);
    onShapeUpdated([], 0);
  };
  
  const getPolygonPoints = (): string => {
    return points.map(point => `${point.x},${point.y}`).join(' ');
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.instructions}>
        Tap to add points (max 10). Drag points to adjust the shape.
      </Text>
      
      <View style={[styles.canvasContainer, { width, height }]} {...panResponder.panHandlers}>
        <Svg width={width} height={height}>
          {points.length > 2 && (
            <Polygon
              points={getPolygonPoints()}
              fill="rgba(33, 150, 243, 0.3)"
              stroke="#2196F3"
              strokeWidth="2"
            />
          )}
          
          {points.map((point, index) => (
            <Circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={pointRadius}
              fill={activePointIndex === index ? '#FF9800' : '#2196F3'}
              stroke="white"
              strokeWidth="2"
            />
          ))}
        </Svg>
      </View>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={resetShape}>
          <Text style={styles.buttonText}>Reset Shape</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 16,
  },
  instructions: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  canvasContainer: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  buttonContainer: {
    marginTop: 16,
    flexDirection: 'row',
  },
  button: {
    backgroundColor: '#FF9800',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default IrregularRoomEditor; 