// Global type declarations for the project

// React and React Native
declare module 'react' {
  export = React;

  namespace React {
    interface ReactNodeArray extends Array<ReactNode> {}
    type ReactFragment = ReactNodeArray;
    interface ReactPortal {
      key: string | null;
      children: ReactNode;
    }
    type ReactNode = 
      | ReactChild
      | ReactFragment
      | ReactPortal
      | boolean
      | null
      | undefined;
    
    // Extend the ReactElement to accept SVG components
    interface ReactElement<P = any, T extends string | JSXElementConstructor<any> = string | JSXElementConstructor<any>> {
      type: T;
      props: P;
      key: Key | null;
    }
  }
}

declare module 'react-native' {
  export * from 'react-native';
}

// React Navigation
declare module '@react-navigation/native' {
  export interface NavigationContainerProps {
    children: React.ReactNode;
  }
  
  export interface NavigationProp<ParamList> {
    navigate<RouteName extends keyof ParamList>(
      ...args: RouteName extends unknown
        ? [screen: RouteName] | [screen: RouteName, params: ParamList[RouteName]]
        : never
    ): void;
    goBack(): void;
    reset(state: any): void;
  }
  
  export interface RouteProp<ParamList, RouteName extends keyof ParamList> {
    key: string;
    name: RouteName;
    params: ParamList[RouteName];
  }
  
  export const NavigationContainer: React.FC<NavigationContainerProps>;
  export const useNavigation: <T = any>() => NavigationProp<T>;
  export const useRoute: <T = any, K extends keyof T = any>() => RouteProp<T, K>;
}

declare module '@react-navigation/stack' {
  import { ComponentType } from 'react';
  import { NavigationProp, RouteProp } from '@react-navigation/native';
  
  export type StackNavigationProp<
    ParamList,
    RouteName extends keyof ParamList = keyof ParamList
  > = NavigationProp<ParamList> & {
    replace<RouteName extends keyof ParamList>(
      ...args: RouteName extends unknown
        ? [screen: RouteName] | [screen: RouteName, params: ParamList[RouteName]]
        : never
    ): void;
    push<RouteName extends keyof ParamList>(
      ...args: RouteName extends unknown
        ? [screen: RouteName] | [screen: RouteName, params: ParamList[RouteName]]
        : never
    ): void;
    pop(count?: number): void;
    popToTop(): void;
  };
  
  export interface StackScreenProps<
    ParamList,
    RouteName extends keyof ParamList = keyof ParamList
  > {
    navigation: StackNavigationProp<ParamList, RouteName>;
    route: RouteProp<ParamList, RouteName>;
  }
  
  export interface StackNavigatorOptions {
    initialRouteName?: string;
    screenOptions?: any;
  }
  
  export interface StackScreenOptions {
    title?: string;
    headerShown?: boolean;
    headerTitle?: string | ((props: any) => React.ReactNode);
    headerRight?: (props: any) => React.ReactNode;
    headerLeft?: (props: any) => React.ReactNode;
    headerStyle?: any;
    headerTitleStyle?: any;
    headerBackTitle?: string;
    headerBackTitleVisible?: boolean;
    cardStyle?: any;
  }
  
  export function createStackNavigator<T = Record<string, object>>(): {
    Navigator: ComponentType<{ initialRouteName?: keyof T } & StackNavigatorOptions>;
    Screen: ComponentType<{
      name: keyof T;
      component: ComponentType<any>;
      options?: StackScreenOptions | ((props: { route: RouteProp<T, keyof T>; navigation: any }) => StackScreenOptions);
    }>;
  };
} 