import { Platform } from 'react-native';
import { 
  withSpring, 
  withTiming, 
  Easing, 
  WithSpringConfig, 
  WithTimingConfig,
  ReduceMotion,
  useSharedValue,
  useAnimatedStyle,
  withDelay,
} from 'react-native-reanimated';

export const DURATION = {
  FAST: 200,
  NORMAL: 300,
  SLOW: 500,
  MOUNT: 400,
};

export const SPRING_CONFIG: {
  BOUNCY: WithSpringConfig;
  DEFAULT: WithSpringConfig;
  STIFF: WithSpringConfig;
  NO_OVERSHOOT: WithSpringConfig;
} = {
  BOUNCY: {
    damping: 8,
    mass: 1,
    stiffness: 100,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
    reduceMotion: ReduceMotion.System,
  },
  DEFAULT: {
    damping: 15,
    mass: 1,
    stiffness: 120,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
    reduceMotion: ReduceMotion.System,
  },
  STIFF: {
    damping: 20,
    mass: 1,
    stiffness: 200,
    overshootClamping: true,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
    reduceMotion: ReduceMotion.System,
  },
  NO_OVERSHOOT: {
    damping: 20,
    mass: 1,
    stiffness: 100,
    overshootClamping: true,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
    reduceMotion: ReduceMotion.System,
  },
};

export const TIMING_CONFIG: {
  DEFAULT: WithTimingConfig;
  EASE_OUT: WithTimingConfig;
  EASE_IN: WithTimingConfig;
} = {
  DEFAULT: {
    duration: DURATION.NORMAL,
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    reduceMotion: ReduceMotion.System,
  },
  EASE_OUT: {
    duration: DURATION.NORMAL,
    easing: Easing.out(Easing.cubic),
    reduceMotion: ReduceMotion.System,
  },
  EASE_IN: {
    duration: DURATION.NORMAL,
    easing: Easing.in(Easing.cubic),
    reduceMotion: ReduceMotion.System,
  },
};

export const fadeId = (duration = DURATION.NORMAL) => ({
  opacity: withTiming(1, { duration }),
});

export const scaleIn = (delay = 0) => ({
  opacity: 0,
  transform: [{ scale: 0.9 }],
});

export const scaleInActive = (delay = 0) => ({
  opacity: withTiming(1, { duration: DURATION.NORMAL }),
  transform: [{ scale: withSpring(1, SPRING_CONFIG.DEFAULT) }],
});

export const usePressAnimation = (scale = 0.96) => {
  const pressed = useSharedValue(1);

  const onPressIn = () => {
    pressed.value = withSpring(scale, SPRING_CONFIG.DEFAULT);
  };

  const onPressOut = () => {
    pressed.value = withSpring(1, SPRING_CONFIG.DEFAULT);
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pressed.value }],
    };
  });

  return { onPressIn, onPressOut, animatedStyle };
};

export const useEntranceAnimation = (delay = 0) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  const start = () => {
    opacity.value = withDelay(delay, withTiming(1, { duration: DURATION.NORMAL }));
    translateY.value = withDelay(delay, withSpring(0, SPRING_CONFIG.DEFAULT));
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ translateY: translateY.value }],
    };
  });

  return { start, animatedStyle };
};

export default {
  DURATION,
  SPRING_CONFIG,
  TIMING_CONFIG,
  usePressAnimation,
  useEntranceAnimation,
};
