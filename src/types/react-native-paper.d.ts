// Type declarations for React Native Paper
declare module 'react-native-paper' {
  import * as React from 'react';
  
  export interface TextInputProps {
    label?: string;
    value?: string;
    mode?: 'flat' | 'outlined';
    disabled?: boolean;
    error?: boolean;
    placeholder?: string;
    secureTextEntry?: boolean;
    multiline?: boolean;
    numberOfLines?: number;
    onChangeText?: (text: string) => void;
    onFocus?: () => void;
    onBlur?: () => void;
    right?: React.ReactNode;
    left?: React.ReactNode;
    keyboardType?: 'default' | 'number-pad' | 'decimal-pad' | 'numeric' | 'email-address' | 'phone-pad';
    style?: any;
    outlineColor?: string;
    activeOutlineColor?: string;
    textColor?: string;
    backgroundColor?: string;
    selectionColor?: string;
    underlineColor?: string;
    activeUnderlineColor?: string;
    dense?: boolean;
    [key: string]: any;
  }
  
  export interface ButtonProps {
    mode?: 'text' | 'outlined' | 'contained';
    dark?: boolean;
    compact?: boolean;
    color?: string;
    loading?: boolean;
    icon?: string | React.ReactNode;
    disabled?: boolean;
    onPress?: () => void;
    contentStyle?: any;
    style?: any;
    labelStyle?: any;
    uppercase?: boolean;
    accessibilityLabel?: string;
    children?: React.ReactNode;
    [key: string]: any;
  }
  
  export interface CardProps {
    elevation?: number;
    onPress?: () => void;
    onLongPress?: () => void;
    style?: any;
    mode?: 'elevated' | 'outlined';
    children?: React.ReactNode;
    [key: string]: any;
  }
  
  export interface CardTitleProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    left?: (props: { size: number }) => React.ReactNode;
    right?: (props: { size: number }) => React.ReactNode;
    style?: any;
    titleStyle?: any;
    subtitleStyle?: any;
    [key: string]: any;
  }
  
  export interface CardContentProps {
    style?: any;
    children?: React.ReactNode;
    [key: string]: any;
  }
  
  export interface CardActionsProps {
    children?: React.ReactNode;
    style?: any;
    [key: string]: any;
  }
  
  export interface RadioButtonProps {
    value: string;
    status?: 'checked' | 'unchecked';
    disabled?: boolean;
    onPress?: () => void;
    color?: string;
    uncheckedColor?: string;
    [key: string]: any;
  }
  
  export interface RadioButtonGroupProps {
    value: string;
    onValueChange: (value: string) => void;
    children?: React.ReactNode;
    [key: string]: any;
  }
  
  export interface IconButtonProps {
    icon: string | React.ReactNode;
    color?: string;
    size?: number;
    disabled?: boolean;
    animated?: boolean;
    onPress?: () => void;
    style?: any;
    [key: string]: any;
  }
  
  export interface TextProps {
    style?: any;
    variant?: 'displayLarge' | 'displayMedium' | 'displaySmall' | 'headlineLarge' | 'headlineMedium' | 'headlineSmall' | 'titleLarge' | 'titleMedium' | 'titleSmall' | 'labelLarge' | 'labelMedium' | 'labelSmall' | 'bodyLarge' | 'bodyMedium' | 'bodySmall';
    children?: React.ReactNode;
    [key: string]: any;
  }
  
  export interface TitleProps {
    style?: any;
    children?: React.ReactNode;
    [key: string]: any;
  }
  
  export interface ParagraphProps {
    style?: any;
    children?: React.ReactNode;
    [key: string]: any;
  }
  
  export type TextInput = React.ComponentType<TextInputProps>;
  export type Button = React.ComponentType<ButtonProps>;
  export type Card = React.ComponentType<CardProps> & {
    Title: React.ComponentType<CardTitleProps>;
    Content: React.ComponentType<CardContentProps>;
    Actions: React.ComponentType<CardActionsProps>;
  };
  export type RadioButton = React.ComponentType<RadioButtonProps> & {
    Group: React.ComponentType<RadioButtonGroupProps>;
    Item: React.ComponentType<any>;
  };
  export type IconButton = React.ComponentType<IconButtonProps>;
  export type Text = React.ComponentType<TextProps>;
  export type Title = React.ComponentType<TitleProps>;
  export type Paragraph = React.ComponentType<ParagraphProps>;
  
  export const Button: Button;
  export const TextInput: TextInput;
  export const Card: Card;
  export const RadioButton: RadioButton;
  export const IconButton: IconButton;
  export const Text: Text;
  export const Title: Title;
  export const Paragraph: Paragraph;
} 