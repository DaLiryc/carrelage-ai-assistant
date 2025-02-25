/**
 * Web polyfill for react-native-camera
 * This provides mock implementations of the camera functions used in the app
 */
import React from 'react';
import { View, Text, Button } from 'react-native';

// Constants
export const Constants = {
  Type: {
    back: 'back',
    front: 'front',
  },
  FlashMode: {
    on: 'on',
    off: 'off',
    auto: 'auto',
    torch: 'torch',
  },
  AutoFocus: {
    on: 'on',
    off: 'off',
  },
  WhiteBalance: {
    auto: 'auto',
    sunny: 'sunny',
    cloudy: 'cloudy',
    shadow: 'shadow',
    fluorescent: 'fluorescent',
    incandescent: 'incandescent',
  },
};

// Mock RNCamera component
const RNCamera = (props) => {
  const { style, children } = props;

  const takePicture = async () => {
    // Mock implementation that returns a data URI of a placeholder image
    return {
      uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      width: 300,
      height: 300,
      exif: {},
    };
  };

  // Expose the takePicture method to the ref
  React.useImperativeHandle(props.ref, () => ({
    takePicture,
  }));

  return (
    <View style={[{ backgroundColor: '#cccccc', alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text>Camera Preview (Web Simulation)</Text>
      <Text style={{ marginTop: 10, fontSize: 12 }}>Camera functionality is limited in web browser</Text>
      {children}
    </View>
  );
};

// Mock function to check if torch is available
export const hasTorch = async () => {
  return false;
};

// Mock face detector
export const FaceDetector = {
  Constants: {
    Mode: {
      fast: 'fast',
      accurate: 'accurate',
    },
    Classifications: {
      all: 'all',
      none: 'none',
    },
    Landmarks: {
      all: 'all',
      none: 'none',
    },
  },
  detectFacesAsync: async () => {
    return { faces: [] };
  },
};

export default RNCamera; 