import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Platform
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import Button from '../components/shared/Button';
import TextInput from '../components/shared/TextInput';
import Dropdown from '../components/shared/Dropdown';
import Card from '../components/shared/Card';
import { useLogger } from '../utils/Logger';
import { ProjectData, RoomDimensions } from '../types/project';

type MeasurementsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Measurements'>;
  route: RouteProp<RootStackParamList, 'Measurements'>;
};

// Room shape options for the dropdown
const roomShapeOptions = [
  { label: 'Rectangle', value: 'rectangle' },
  { label: 'Square', value: 'square' },
  { label: 'L-Shaped', value: 'lshaped' },
  { label: 'Custom', value: 'custom' },
];

// Unit options for the dropdown
const unitOptions = [
  { label: 'Centimeters', value: 'cm' },
  { label: 'Meters', value: 'm' },
  { label: 'Inches', value: 'in' },
  { label: 'Feet', value: 'ft' },
];

/**
 * Room Measurements Screen for capturing room dimensions
 */
const MeasurementsScreen: React.FC<MeasurementsScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('MeasurementsScreen');
  const projectName = route.params?.projectName || 'New Project';
  
  // State for room measurements
  const [roomShape, setRoomShape] = useState('rectangle');
  const unit = 'm'; // Hardcoded to meters
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');
  const [widthError, setWidthError] = useState('');
  const [lengthError, setLengthError] = useState('');
  
  // State for L-shaped room additional measurements
  const [extension1Width, setExtension1Width] = useState('');
  const [extension1Length, setExtension1Length] = useState('');
  const [extension1WidthError, setExtension1WidthError] = useState('');
  const [extension1LengthError, setExtension1LengthError] = useState('');

  // State for tile and grout measurements
  const [tileWidth, setTileWidth] = useState('');
  const [tileLength, setTileLength] = useState('');
  const [groutSize, setGroutSize] = useState('');
  const [tileWidthError, setTileWidthError] = useState('');
  const [tileLengthError, setTileLengthError] = useState('');
  const [groutSizeError, setGroutSizeError] = useState('');

  // Log component mounting
  useEffect(() => {
    logger.log(`Measurements Screen mounted with project: ${projectName}`);
    return () => {
      logger.log('Measurements Screen unmounted');
    };
  }, []);

  // Validate input fields
  const validateInputs = () => {
    let isValid = true;
    
    // Reset errors
    setWidthError('');
    setLengthError('');
    setExtension1WidthError('');
    setExtension1LengthError('');
    setTileWidthError('');
    setTileLengthError('');
    setGroutSizeError('');
    
    // Validate width
    if (!width.trim()) {
      setWidthError('Width is required');
      isValid = false;
    } else if (isNaN(Number(width)) || Number(width) <= 0) {
      setWidthError('Please enter a valid positive number');
      isValid = false;
    }
    
    // Validate length
    if (!length.trim()) {
      setLengthError('Length is required');
      isValid = false;
    } else if (isNaN(Number(length)) || Number(length) <= 0) {
      setLengthError('Please enter a valid positive number');
      isValid = false;
    }
    
    // Validate L-shaped room extensions if needed
    if (roomShape === 'lshaped') {
      if (!extension1Width.trim()) {
        setExtension1WidthError('Extension width is required');
        isValid = false;
      } else if (isNaN(Number(extension1Width)) || Number(extension1Width) <= 0) {
        setExtension1WidthError('Please enter a valid positive number');
        isValid = false;
      }
      
      if (!extension1Length.trim()) {
        setExtension1LengthError('Extension length is required');
        isValid = false;
      } else if (isNaN(Number(extension1Length)) || Number(extension1Length) <= 0) {
        setExtension1LengthError('Please enter a valid positive number');
        isValid = false;
      }
    }
    
    // Validate tile width
    if (!tileWidth.trim()) {
      setTileWidthError('Tile width is required');
      isValid = false;
    } else if (isNaN(Number(tileWidth)) || Number(tileWidth) <= 0) {
      setTileWidthError('Please enter a valid positive number');
      isValid = false;
    }

    // Validate tile length
    if (!tileLength.trim()) {
      setTileLengthError('Tile length is required');
      isValid = false;
    } else if (isNaN(Number(tileLength)) || Number(tileLength) <= 0) {
      setTileLengthError('Please enter a valid positive number');
      isValid = false;
    }

    // Validate grout size
    if (!groutSize.trim()) {
      setGroutSizeError('Grout size is required');
      isValid = false;
    } else if (isNaN(Number(groutSize)) || Number(groutSize) < 0) { // Grout size can be 0
      setGroutSizeError('Please enter a valid non-negative number');
      isValid = false;
    }
    
    return isValid;
  };

  // Handle continue to tile configuration
  const handleContinue = () => {
    if (validateInputs()) {
      const currentDimensions: RoomDimensions = {
        width: parseFloat(width),
        length: parseFloat(length),
      };

      const projectDataForNextScreen: ProjectData = {
        id: `temp-${Date.now()}`,
        name: projectName,
        dimensions: currentDimensions,
        tileConfig: {
          tileWidth: tileWidth,
          tileHeight: tileLength,
          groutWidth: groutSize,
          pattern: 'grid',
          tileColor: '#FFFFFF',
          groutColor: '#CCCCCC',
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: 'temp-user',
      };
      
      logger.log(`Continuing to Cutting Guide with projectData: ${JSON.stringify(projectDataForNextScreen)}`);
      navigation.navigate('CuttingGuide', { projectData: projectDataForNextScreen });
    }
  };
  
  // Handle cancellation
  const handleCancel = () => {
    logger.log('Cancelling measurements input');
    Alert.alert(
      'Confirm Cancel',
      'Are you sure you want to cancel? All entered measurements will be lost.',
      [
        {
          text: 'No, Continue Editing',
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel',
          onPress: () => {
            logger.log('Navigating back to Home');
            navigation.navigate('Home');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.headerTitle}>Room Measurements</Text>
        <Text style={styles.headerSubtitle}>Project: {projectName}</Text>
        
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Room Details</Text>
          
          <Dropdown
            label="Room Shape"
            items={roomShapeOptions}
            selectedValue={roomShape}
            onValueChange={setRoomShape}
          />
          
          <Text style={{ marginBottom: 10, color: '#666' }}>Measurement Unit: <Text style={{ fontWeight: 'bold' }}>Meters (m)</Text></Text>
          
          <View style={styles.inputRow}>
            <View style={styles.inputContainer}>
              <TextInput
                label="Room Width (m)"
                value={width}
                onChangeText={setWidth}
                placeholder="Enter room width in meters"
                error={widthError}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputContainer}>
              <TextInput
                label="Room Length (m)"
                value={length}
                onChangeText={setLength}
                placeholder="Enter room length in meters"
                error={lengthError}
                keyboardType="numeric"
              />
            </View>
          </View>
          
          {roomShape === 'lshaped' && (
            <View style={styles.extensionContainer}>
              <Text style={styles.sectionTitle}>L-Extension Measurements</Text>
              
              <View style={styles.inputRow}>
                <View style={styles.inputContainer}>
                  <TextInput
                    label="Extension Width"
                    value={extension1Width}
                    onChangeText={setExtension1Width}
                    placeholder="Enter width"
                    error={extension1WidthError}
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={styles.inputContainer}>
                  <TextInput
                    label="Extension Length"
                    value={extension1Length}
                    onChangeText={setExtension1Length}
                    placeholder="Enter length"
                    error={extension1LengthError}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>
          )}
        </Card>
        
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Tile & Grout Details</Text>

          <View style={styles.inputRow}>
            <View style={styles.inputContainer}>
              <TextInput
                label="Tile Width (cm)"
                value={tileWidth}
                onChangeText={setTileWidth}
                placeholder="Enter tile width in centimeters"
                error={tileWidthError}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.inputContainer}>
              <TextInput
                label="Tile Length (cm)"
                value={tileLength}
                onChangeText={setTileLength}
                placeholder="Enter tile length in centimeters"
                error={tileLengthError}
                keyboardType="numeric"
              />
            </View>
          </View>

          <TextInput
            label="Grout Size (cm)"
            value={groutSize}
            onChangeText={setGroutSize}
            placeholder="Enter grout size in centimeters"
            error={groutSizeError}
            keyboardType="numeric"
          />
        </Card>
        
        <View style={styles.buttonContainer}>
          <Button
            title="Cancel"
            onPress={handleCancel}
            variant="outline"
            style={styles.button}
          />
          <Button
            title="Continue"
            onPress={handleContinue}
            style={styles.button}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  scrollContainer: {
    flex: 1
  },
  contentContainer: {
    padding: 20
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 20
  },
  card: {
    marginBottom: 20
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333333'
  },
  inputRow: {
    flexDirection: 'row',
    marginHorizontal: -8
  },
  inputContainer: {
    flex: 1,
    paddingHorizontal: 8
  },
  extensionContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#eeeeee'
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333333'
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10
  },
  button: {
    minWidth: 120,
    marginLeft: 10
  }
});

export default MeasurementsScreen; 