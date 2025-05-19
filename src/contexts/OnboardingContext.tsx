/**
 * OnboardingContext.tsx
 * Context for managing onboarding state and showing onboarding screens to new users
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useLogger } from '../utils/Logger';

interface OnboardingContextType {
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
  showOnboarding: () => void;
  shouldShowOnboarding: boolean;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

const ONBOARDING_COMPLETED_KEY = '@tile_cutting_guide:onboarding_completed';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(true);
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const logger = useLogger('OnboardingContext');

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  useEffect(() => {
    if (shouldShowOnboarding && navigation) {
      logger.log('Navigating to onboarding screen');
      navigation.navigate('Onboarding');
    }
  }, [shouldShowOnboarding, navigation]);

  const checkOnboardingStatus = async () => {
    try {
      const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
      const completed = value === 'true';
      setHasCompletedOnboarding(completed);
      
      if (!completed) {
        logger.log('First time user detected, will show onboarding');
        setShouldShowOnboarding(true);
      }
    } catch (error) {
      logger.error('Error checking onboarding status:', error);
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
      setHasCompletedOnboarding(true);
      setShouldShowOnboarding(false);
      logger.log('Onboarding completed and saved');
    } catch (error) {
      logger.error('Error saving onboarding status:', error);
    }
  };

  const showOnboarding = () => {
    setShouldShowOnboarding(true);
  };

  return (
    <OnboardingContext.Provider
      value={{
        hasCompletedOnboarding,
        completeOnboarding,
        showOnboarding,
        shouldShowOnboarding,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};

export default OnboardingContext; 