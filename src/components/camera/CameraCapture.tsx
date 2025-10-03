import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Dimensions, Platform } from 'react-native';
import { RNCamera } from 'react-native-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CameraCaptureProps {
  onImageCaptured: (imageUri: string) => void;
  onCancel: () => void;
  enableCalibration?: boolean;
  calibrationMode?: boolean;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onImageCaptured, onCancel }) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [flash, setFlash] = useState<'off' | 'on' | 'auto'>('auto');
  const [captureInProgress, setCaptureInProgress] = useState(false);
  const cameraRef = useRef<RNCamera>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Permission check is handled by RNCamera component
    // This is just a placeholder for additional setup if needed
  }, []);

  const handleCapture = async () => {
    if (cameraRef.current && !captureInProgress) {
      try {
        setCaptureInProgress(true);
        
        const options = { 
          quality: 0.85, 
          base64: false,
          fixOrientation: true,
          forceUpOrientation: true,
        };
        
        const data = await cameraRef.current.takePictureAsync(options);
        
        if (data.uri) {
          onImageCaptured(data.uri);
        } else {
          Alert.alert('Error', 'Failed to capture image');
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to capture image: ' + (error instanceof Error ? error.message : String(error)));
      } finally {
        setCaptureInProgress(false);
      }
    }
  };

  const toggleFlash = () => {
    setFlash(current => {
      switch (current) {
        case 'off': return 'on';
        case 'on': return 'auto';
        case 'auto': return 'off';
        default: return 'auto';
      }
    });
  };

  if (hasPermission === false) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Camera permission is required to use this feature.
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={onCancel}>
          <Text style={styles.permissionButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <RNCamera
        ref={cameraRef}
        style={styles.cameraPreview}
        type={RNCamera.Constants.Type.back}
        flashMode={RNCamera.Constants.FlashMode[flash]}
        captureAudio={false}
        androidCameraPermissionOptions={{
          title: 'Permission to use camera',
          message: 'We need your permission to use your camera',
          buttonPositive: 'Ok',
          buttonNegative: 'Cancel',
        }}
        onStatusChange={({ cameraStatus }) => {
          setHasPermission(cameraStatus === 'READY');
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.referenceGuide}>
            <Text style={styles.referenceText}>
              Position room corners within frame
            </Text>
          </View>
        </View>
      </RNCamera>
      
      <View style={styles.controls}>
        <TouchableOpacity style={styles.button} onPress={onCancel}>
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.captureButton,
            captureInProgress && styles.captureButtonDisabled
          ]} 
          onPress={handleCapture}
          disabled={captureInProgress}
        >
          <View style={styles.captureButtonInner} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={toggleFlash}>
          <Text style={styles.buttonText}>
            Flash: {flash.charAt(0).toUpperCase() + flash.slice(1)}
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          Position the camera to capture the entire room.
        </Text>
        <Text style={styles.instructionText}>
          Make sure the lighting is good and the room is clear.
        </Text>
      </View>
    </View>
  );
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraPreview: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  referenceGuide: {
    width: width * 0.8,
    height: height * 0.4,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  referenceText: {
    color: 'white',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 8,
    borderRadius: 4,
    fontSize: 14,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  permissionButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  button: {
    padding: 15,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
  },
  instructions: {
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  instructionText: {
    color: 'white',
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
});

export default CameraCapture; 