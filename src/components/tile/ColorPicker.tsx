import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { TextInput, Title, Button, useTheme } from 'react-native-paper';

interface ColorPickerProps {
  color: string;
  onColorChange: (color: string) => void;
  label: string;
}

const PRESET_COLORS = [
  '#FFFFFF', // White
  '#F5F5F5', // Light Gray
  '#E0E0E0', // Gray
  '#BDBDBD', // Medium Gray
  '#9E9E9E', // Dark Gray
  '#757575', // Darker Gray
  '#616161', // Very Dark Gray
  '#424242', // Almost Black
  '#EFEBE9', // Light Beige
  '#D7CCC8', // Beige
  '#A1887F', // Dark Beige
  '#795548', // Brown
  '#FFEBEE', // Light Pink
  '#FFCDD2', // Pink
  '#EF9A9A', // Dark Pink
  '#E57373', // Red
  '#FFF3E0', // Light Orange
  '#FFE0B2', // Orange
  '#FFB74D', // Dark Orange
  '#FFA726', // Deep Orange
];

const ColorPicker: React.FC<ColorPickerProps> = ({
  color,
  onColorChange,
  label,
}) => {
  const theme = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [tempColor, setTempColor] = useState(color);

  const handleColorSelect = (selectedColor: string) => {
    setTempColor(selectedColor);
  };

  const handleConfirm = () => {
    onColorChange(tempColor);
    setModalVisible(false);
  };

  const handleCancel = () => {
    setTempColor(color);
    setModalVisible(false);
  };

  const isValidHexColor = (hex: string) => {
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
  };

  return (
    <View style={styles.container}>
      <Title style={styles.label}>{label}</Title>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={[styles.colorPreview, { backgroundColor: color }]}
      >
        <View style={styles.colorValue}>
          <TextInput
            value={color}
            editable={false}
            style={[styles.colorText, { backgroundColor: theme.colors.surface }]}
          />
        </View>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <Title style={styles.modalTitle}>{`Select ${label}`}</Title>
            
            <TextInput
              label="Hex Color"
              value={tempColor}
              onChangeText={(text) => {
                const formattedText = text.startsWith('#') ? text : `#${text}`;
                setTempColor(formattedText.toUpperCase());
              }}
              error={!isValidHexColor(tempColor)}
              style={styles.hexInput}
            />

            <View style={styles.presetContainer}>
              {PRESET_COLORS.map((presetColor) => (
                <TouchableOpacity
                  key={presetColor}
                  style={[
                    styles.presetColor,
                    { backgroundColor: presetColor },
                    tempColor === presetColor && styles.selectedPreset,
                  ]}
                  onPress={() => handleColorSelect(presetColor)}
                />
              ))}
            </View>

            <View style={styles.previewContainer}>
              <Title style={styles.previewLabel}>Preview</Title>
              <View
                style={[styles.colorPreviewLarge, { backgroundColor: tempColor }]}
              />
            </View>

            <View style={styles.buttonContainer}>
              <Button
                mode="outlined"
                onPress={handleCancel}
                style={styles.button}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleConfirm}
                style={styles.button}
                disabled={!isValidHexColor(tempColor)}
              >
                Confirm
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  colorPreview: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'center',
    padding: 4,
  },
  colorValue: {
    position: 'absolute',
    right: 4,
    borderRadius: 4,
    overflow: 'hidden',
  },
  colorText: {
    height: 32,
    paddingHorizontal: 8,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  hexInput: {
    marginBottom: 16,
  },
  presetContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  presetColor: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  selectedPreset: {
    borderWidth: 2,
    borderColor: '#000',
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  previewLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  colorPreviewLarge: {
    width: 100,
    height: 100,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  button: {
    minWidth: 100,
  },
});

export default ColorPicker; 