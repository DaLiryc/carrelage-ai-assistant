/**
 * RoomTypeScreen.tsx
 * Screen for selecting the room type (rectangular or custom shape).
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import theme from '../../utils/theme';
import { RoomTypeScreenNavigationProp } from '../../types/navigation';

interface RoomTypeScreenProps {
  navigation: RoomTypeScreenNavigationProp;
  route: {
    params: {
      projectId: string;
    };
  };
}

const RoomTypeScreen: React.FC<RoomTypeScreenProps> = ({ navigation, route }) => {
  const handleRectangularRoom = () => {
    navigation.navigate('RoomDimensions', { projectId: route.params.projectId, roomId: 'new' });
  };

  const handleCustomShapeRoom = () => {
    navigation.navigate('CustomShape', { projectId: route.params.projectId });
  };

  return (
    <View style={styles.container}>
      <Text testID="room-type-title" style={styles.title}>Select Room Type</Text>
      <Text style={styles.subtitle}>Choose the shape of your room</Text>

      <View style={styles.buttonContainer}>
        <Button
          testID="rectangular-room-button"
          mode="contained"
          onPress={handleRectangularRoom}
          style={styles.button}
        >
          Rectangular Room
        </Button>

        <Button
          testID="custom-shape-room-button"
          mode="contained"
          onPress={handleCustomShapeRoom}
          style={styles.button}
        >
          Custom Shape Room
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xl,
    textAlign: 'center',
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
  button: {
    padding: theme.spacing.sm,
  },
});

export default RoomTypeScreen; 