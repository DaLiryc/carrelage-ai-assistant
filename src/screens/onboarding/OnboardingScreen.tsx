/**
 * OnboardingScreen.tsx
 * Screen component that guides new users through the app's features
 * Includes step-by-step introduction to key features and functionality
 */

import React, { useState } from 'react';
import { View, StyleSheet, Dimensions, Platform } from 'react-native';
import { Text, Button, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useAuth } from '../../contexts/AuthContext';
import { useLogger } from '../../utils/Logger';
import { useOnboarding } from '../../contexts/OnboardingContext';

const { width } = Dimensions.get('window');

const onboardingSteps = [
  {
    title: 'Welcome to Tile Cutting Guide',
    description: 'Your complete solution for planning and executing tile installations with precision.',
    icon: '🎯',
  },
  {
    title: 'Create Projects',
    description: 'Start by creating a new project. Add room measurements and tile specifications to get started.',
    icon: '📐',
  },
  {
    title: 'Choose Patterns',
    description: 'Select from various tile patterns including grid, brick, herringbone, and more.',
    icon: '🔲',
  },
  {
    title: 'Get Cutting Guide',
    description: 'Receive precise cutting instructions and material estimates for your project.',
    icon: '✂️',
  },
  {
    title: 'Save & Share',
    description: 'Save your projects and share them with clients or contractors.',
    icon: '💾',
  },
];

type OnboardingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;

export const OnboardingScreen: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const theme = useTheme();
  const navigation = useNavigation<OnboardingScreenNavigationProp>();
  const { user } = useAuth();
  const logger = useLogger('OnboardingScreen');
  const { completeOnboarding } = useOnboarding();

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = async () => {
    logger.log('Onboarding completed');
    await completeOnboarding();
    navigation.navigate('Home');
  };

  const currentStepData = onboardingSteps[currentStep];
  const isLastStep = currentStep === onboardingSteps.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.stepContainer}>
          <Text style={styles.icon}>{currentStepData.icon}</Text>
          <Text style={styles.title}>{currentStepData.title}</Text>
          <Text style={styles.description}>{currentStepData.description}</Text>
        </View>

        <View style={styles.progressContainer}>
          {onboardingSteps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index === currentStep && styles.progressDotActive,
              ]}
            />
          ))}
        </View>

        <View style={styles.buttonContainer}>
          {!isLastStep && (
            <Button
              mode="text"
              onPress={handleSkip}
              style={styles.skipButton}
            >
              Skip
            </Button>
          )}
          <Button
            mode="contained"
            onPress={handleNext}
            style={styles.nextButton}
          >
            {isLastStep ? 'Get Started' : 'Next'}
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  icon: {
    fontSize: 64,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#333',
  },
  description: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
    lineHeight: 24,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 32,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
    marginHorizontal: 4,
  },
  progressDotActive: {
    backgroundColor: '#007AFF',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 0 : 24,
  },
  skipButton: {
    minWidth: 80,
  },
  nextButton: {
    minWidth: 120,
  },
});

export default OnboardingScreen; 