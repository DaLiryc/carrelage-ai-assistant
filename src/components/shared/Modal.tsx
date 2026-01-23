import React, { FC } from 'react';
import {
   View,
   StyleSheet,
   Modal as RNModal,
   TouchableWithoutFeedback,
   Dimensions
 } from 'react-native';
import theme from '../../utils/theme';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

interface ModalProps {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  contentContainerStyle?: any;
  testID?: string;
}

const Modal: FC<ModalProps> = ({
  visible,
  onDismiss,
  children,
  footer,
  contentContainerStyle,
  testID,
}) => {
  return (
    <RNModal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onDismiss}
      testID={testID}
    >
      <TouchableWithoutFeedback onPress={onDismiss}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={(e: any) => e.stopPropagation()}>
            <Animated.View 
              entering={ZoomIn.duration(300)}
              exiting={ZoomOut.duration(200)}
              style={[styles.container, contentContainerStyle]}
            >
              <View style={styles.content}>
                {children}
              </View>
              
              {footer && (
                <View style={styles.footer}>
                  {footer}
                </View>
              )}
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.md,
    width: width > 500 ? 500 : width * 0.9,
    maxHeight: height * 0.8,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  content: {
    padding: theme.spacing.lg,
  },
  footer: {
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

export default Modal;
