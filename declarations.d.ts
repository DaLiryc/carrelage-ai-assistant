// This file is used to declare module types for packages that don't have TypeScript definitions

declare module 'react-native-svg' {
  import React from 'react';
  import { ViewProps } from 'react-native';

  export interface SvgProps extends ViewProps {
    width?: number | string;
    height?: number | string;
    viewBox?: string;
    preserveAspectRatio?: string;
    color?: string;
    title?: string;
  }

  export class Svg extends React.Component<SvgProps> {}

  export interface RectProps extends SvgProps {
    x?: number | string;
    y?: number | string;
    width?: number | string;
    height?: number | string;
    rx?: number | string;
    ry?: number | string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number | string;
    transform?: string;
  }

  export class Rect extends React.Component<RectProps> {}

  export interface LineProps extends SvgProps {
    x1?: number | string;
    y1?: number | string;
    x2?: number | string;
    y2?: number | string;
    stroke?: string;
    strokeWidth?: number | string;
    strokeDasharray?: string;
  }

  export class Line extends React.Component<LineProps> {}

  export interface PolygonProps extends SvgProps {
    points?: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number | string;
  }

  export class Polygon extends React.Component<PolygonProps> {}

  export interface PathProps extends SvgProps {
    d?: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number | string;
  }

  export class Path extends React.Component<PathProps> {}

  export interface TextProps extends SvgProps {
    x?: number | string;
    y?: number | string;
    dx?: number | string;
    dy?: number | string;
    rotate?: number | string;
    fontSize?: number | string;
    fontWeight?: string;
    textAnchor?: 'start' | 'middle' | 'end';
    fill?: string;
  }

  export class Text extends React.Component<TextProps> {}
}

declare module 'react-native-share' {
  import { ComponentType } from 'react';

  export interface ShareOptions {
    message?: string;
    title?: string;
    url?: string;
    subject?: string;
    email?: string;
    recipient?: string;
    social?: string;
    failOnCancel?: boolean;
    showAppsToView?: boolean;
  }

  export interface ShareSingleOptions {
    message?: string;
    title?: string;
    url?: string;
    subject?: string;
    social: string;
    forceDialog?: boolean;
  }

  export interface ShareOpenResult {
    app?: string;
    dismissedAction?: boolean;
  }

  export default class Share {
    static open(options: ShareOptions): Promise<ShareOpenResult>;
    static shareSingle(options: ShareSingleOptions): Promise<ShareOpenResult>;
  }
}

declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.gif';
declare module '*.svg'; 