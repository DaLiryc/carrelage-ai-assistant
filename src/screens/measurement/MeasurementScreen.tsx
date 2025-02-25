import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert, Modal, Image } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { v4 as uuidv4 } from 'uuid';
import CameraCapture from '../../components/camera/CameraCapture';
import IrregularRoomEditor from '../../components/measurement/IrregularRoomEditor';
import ReferenceObjectSelector from '../../components/measurement/ReferenceObjectSelector';
import { 
  calculateRectangularArea, 
  calculateIrregularArea, 
  calculateIrregularPerimeter,
  Point
} from '../../utils/calculations/MeasurementUtils';
import { 
  saveImage, 
  saveProject, 
  ProjectData,
  isRectangularDimensions,
  isIrregularDimensions
} from '../../utils/storage/StorageUtils';

type RootStackParamList = {
  Home: undefined;
  Measurement: undefined;
  TileConfig: { projectId: string };
};

type MeasurementScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Measurement'>;
};

type RoomDimensions = {
  width: string;
  length: string;
};

const MeasurementScreen: React.FC<MeasurementScreenProps> = ({ navigation }) => {
  const [roomType, setRoomType] = useState<'rectangular' | 'irregular'>('rectangular');
  const [dimensions, setDimensions] = useState<RoomDimensions>({ width: '', length: '' });
  const [irregularPoints, setIrregularPoints] = useState<Point[]>([]);
  const [irregularArea, setIrregularArea] = useState<number>(0);
  const [unit, setUnit] = useState<'feet' | 'meters'>('feet');
  const [showCamera, setShowCamera] = useState(false);
  const [showReferenceSelector, setShowReferenceSelector] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string>('New Project');
  const [isSaving, setIsSaving] = useState(false);
  const [showReferenceInput, setShowReferenceInput] = useState(false);
  const [referenceObject, setReferenceObject] = useState({
    realWorldLength: '',
    pixelLength: 0,
    description: 'Door width',
  });

  const handleDimensionChange = (key: keyof RoomDimensions, value: string) => {
    // Only allow numeric input with decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setDimensions({ ...dimensions, [key]: value });
    }
  };

  const handleReferenceChange = (key: 'realWorldLength' | 'description', value: string) => {
    if (key === 'realWorldLength') {
      // Only allow numeric input with decimal point
      if (value === '' || /^\d*\.?\d*$/.test(value)) {
        setReferenceObject({ ...referenceObject, [key]: value });
      }
    } else {
      setReferenceObject({ ...referenceObject, [key]: value });
    }
  };

  const calculateArea = (): number => {
    if (roomType === 'rectangular') {
      const width = parseFloat(dimensions.width) || 0;
      const length = parseFloat(dimensions.length) || 0;
      return calculateRectangularArea(width, length);
    } else {
      return irregularArea;
    }
  };

  const handleIrregularShapeUpdated = (points: Point[], area: number) => {
    setIrregularPoints(points);
    setIrregularArea(area);
  };

  const handleReferenceMeasurementComplete = (pixelLength: number) => {
    setReferenceObject({
      ...referenceObject,
      pixelLength,
    });
    setShowReferenceSelector(false);
    setShowReferenceInput(true);
  };

  const handleSaveMeasurements = async () => {
    if (roomType === 'rectangular' && (!dimensions.width || !dimensions.length)) {
      Alert.alert('Missing Information', 'Please enter both width and length');
      return;
    }

    if (roomType === 'irregular' && irregularPoints.length < 3) {
      Alert.alert('Invalid Shape', 'Please create a valid shape with at least 3 points');
      return;
    }

    try {
      setIsSaving(true);

      // Create a new project object
      const project: ProjectData = {
        id: uuidv4(),
        name: projectName,
        createdAt: new Date().getTime(),
        updatedAt: new Date().getTime(),
        roomType,
        dimensions: roomType === 'rectangular' 
          ? {
              width: parseFloat(dimensions.width),
              length: parseFloat(dimensions.length),
            }
          : {
              points: irregularPoints,
              area: irregularArea,
              perimeter: calculateIrregularPerimeter(irregularPoints),
            },
        unit,
        images: [],
      };

      // If reference object information is provided
      if (showReferenceInput && referenceObject.realWorldLength && referenceObject.pixelLength > 0) {
        project.referenceObject = {
          realWorldLength: parseFloat(referenceObject.realWorldLength),
          pixelLength: referenceObject.pixelLength,
          description: referenceObject.description,
        };
      }

      // If there's a captured image, save it
      if (capturedImage) {
        const savedImageUri = await saveImage(capturedImage);
        project.images.push(savedImageUri);
      }

      // Save the project
      const savedProject = await saveProject(project);

      // Navigate to the tile configuration screen
      Alert.alert(
        'Project Saved',
        'Would you like to configure tiles for this room now?',
        [
          { 
            text: 'Later', 
            onPress: () => navigation.navigate('Home'),
            style: 'cancel'
          },
          {
            text: 'Configure Now',
            onPress: () => navigation.navigate('TileConfig', { projectId: savedProject.id })
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save project: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageCaptured = async (imageUri: string) => {
    setCapturedImage(imageUri);
    setShowCamera(false);
    
    // Ask if user wants to specify a reference object
    Alert.alert(
      'Reference Object',
      'Would you like to specify a reference object in the image for accurate measurements?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes', 
          onPress: () => setShowReferenceSelector(true)
        }
      ]
    );
  };

  return (
    <>
      <ScrollView style={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Project Name</Text>
          <TextInput
            style={styles.nameInput}
            value={projectName}
            onChangeText={setProjectName}
            placeholder="Enter project name"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Room Type</Text>
          <View style={styles.roomTypeContainer}>
            <TouchableOpacity
              style={[
                styles.roomTypeButton,
                roomType === 'rectangular' && styles.roomTypeButtonActive
              ]}
              onPress={() => setRoomType('rectangular')}
            >
              <Text style={[
                styles.roomTypeText,
                roomType === 'rectangular' && styles.roomTypeTextActive
              ]}>
                Rectangular
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.roomTypeButton,
                roomType === 'irregular' && styles.roomTypeButtonActive
              ]}
              onPress={() => setRoomType('irregular')}
            >
              <Text style={[
                styles.roomTypeText,
                roomType === 'irregular' && styles.roomTypeTextActive
              ]}>
                Irregular
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Measurement Unit</Text>
          <View style={styles.unitContainer}>
            <TouchableOpacity
              style={[
                styles.unitButton,
                unit === 'feet' && styles.unitButtonActive
              ]}
              onPress={() => setUnit('feet')}
            >
              <Text style={[
                styles.unitText,
                unit === 'feet' && styles.unitTextActive
              ]}>
                Feet
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.unitButton,
                unit === 'meters' && styles.unitButtonActive
              ]}
              onPress={() => setUnit('meters')}
            >
              <Text style={[
                styles.unitText,
                unit === 'meters' && styles.unitTextActive
              ]}>
                Meters
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {capturedImage && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Captured Image</Text>
            <Image 
              source={{ uri: capturedImage }} 
              style={styles.capturedImage}
              resizeMode="contain"
            />
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.imageButton}
                onPress={() => setShowCamera(true)}
              >
                <Text style={styles.imageButtonText}>Retake Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.imageButton, styles.referenceButton]}
                onPress={() => setShowReferenceSelector(true)}
              >
                <Text style={styles.imageButtonText}>Set Reference</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {showReferenceInput && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Reference Object</Text>
            <Text style={styles.instructions}>
              Specify a known object in the image to calibrate measurements
            </Text>
            
            <View style={styles.inputRow}>
              <Text style={styles.inputLabel}>Length:</Text>
              <TextInput
                style={styles.input}
                value={referenceObject.realWorldLength}
                onChangeText={(value) => handleReferenceChange('realWorldLength', value)}
                keyboardType="numeric"
                placeholder={`Length in ${unit}`}
              />
              <Text style={styles.unitLabel}>{unit}</Text>
            </View>
            
            <View style={styles.inputRow}>
              <Text style={styles.inputLabel}>Description:</Text>
              <TextInput
                style={styles.input}
                value={referenceObject.description}
                onChangeText={(value) => handleReferenceChange('description', value)}
                placeholder="e.g., Door width, Tile size"
              />
            </View>
            
            {referenceObject.pixelLength > 0 && (
              <Text style={styles.referenceInfo}>
                Measured: {referenceObject.pixelLength.toFixed(2)} pixels
              </Text>
            )}
          </View>
        )}

        {roomType === 'rectangular' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Room Dimensions</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputLabel}>Width:</Text>
              <TextInput
                style={styles.input}
                value={dimensions.width}
                onChangeText={(value) => handleDimensionChange('width', value)}
                keyboardType="numeric"
                placeholder={`Width in ${unit}`}
              />
              <Text style={styles.unitLabel}>{unit}</Text>
            </View>
            <View style={styles.inputRow}>
              <Text style={styles.inputLabel}>Length:</Text>
              <TextInput
                style={styles.input}
                value={dimensions.length}
                onChangeText={(value) => handleDimensionChange('length', value)}
                keyboardType="numeric"
                placeholder={`Length in ${unit}`}
              />
              <Text style={styles.unitLabel}>{unit}</Text>
            </View>
          </View>
        )}

        {roomType === 'irregular' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Irregular Room Shape</Text>
            <Text style={styles.instructions}>
              Draw the shape of your room by adding points
            </Text>
            
            <IrregularRoomEditor
              onShapeUpdated={handleIrregularShapeUpdated}
              initialPoints={irregularPoints}
            />
            
            {irregularPoints.length >= 3 && (
              <Text style={styles.areaText}>
                Estimated Area: {irregularArea.toFixed(2)} square {unit}
              </Text>
            )}
          </View>
        )}

        <TouchableOpacity
          style={styles.cameraButton}
          onPress={() => setShowCamera(true)}
        >
          <Text style={styles.cameraButtonText}>Use Camera to Measure</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSaveMeasurements}
          disabled={isSaving}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : 'Save Project'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={showCamera}
        animationType="slide"
        onRequestClose={() => setShowCamera(false)}
      >
        <CameraCapture
          onImageCaptured={handleImageCaptured}
          onCancel={() => setShowCamera(false)}
        />
      </Modal>

      <Modal
        visible={showReferenceSelector && capturedImage !== null}
        animationType="slide"
        onRequestClose={() => setShowReferenceSelector(false)}
      >
        {capturedImage && (
          <ReferenceObjectSelector
            imageUri={capturedImage}
            onMeasurementComplete={handleReferenceMeasurementComplete}
            onCancel={() => setShowReferenceSelector(false)}
          />
        )}
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  nameInput: {
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
    fontSize: 16,
  },
  roomTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roomTypeButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  roomTypeButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  roomTypeText: {
    color: '#333',
  },
  roomTypeTextActive: {
    color: 'white',
  },
  unitContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  unitButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  unitButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  unitText: {
    color: '#333',
  },
  unitTextActive: {
    color: 'white',
  },
  capturedImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#f0f0f0',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  imageButton: {
    flex: 1,
    backgroundColor: '#FF9800',
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  referenceButton: {
    backgroundColor: '#9C27B0',
  },
  imageButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputLabel: {
    width: 80,
    fontSize: 16,
    color: '#333',
  },
  input: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
  },
  unitLabel: {
    marginLeft: 8,
    width: 50,
    fontSize: 16,
    color: '#666',
  },
  instructions: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  areaText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    marginTop: 16,
    textAlign: 'center',
  },
  referenceInfo: {
    fontSize: 14,
    color: '#9C27B0',
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },
  cameraButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  cameraButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 32,
  },
  saveButtonDisabled: {
    backgroundColor: '#90CAF9',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MeasurementScreen; 