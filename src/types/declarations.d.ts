// Type declarations for external modules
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

  export interface RectProps extends ViewProps {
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

  export interface LineProps extends ViewProps {
    x1?: number | string;
    y1?: number | string;
    x2?: number | string;
    y2?: number | string;
    stroke?: string;
    strokeWidth?: number | string;
    strokeDasharray?: string;
  }

  export interface PolygonProps extends ViewProps {
    points?: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number | string;
  }

  export interface CircleProps extends ViewProps {
    cx?: number | string;
    cy?: number | string;
    r?: number | string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number | string;
  }

  export interface PathProps extends ViewProps {
    d?: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number | string;
  }

  export interface TextProps extends ViewProps {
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

  export interface GProps extends ViewProps {
    transform?: string;
  }

  export class Svg extends React.Component<SvgProps> {}
  export class Rect extends React.Component<RectProps> {}
  export class Circle extends React.Component<CircleProps> {}
  export class Line extends React.Component<LineProps> {}
  export class Polygon extends React.Component<PolygonProps> {}
  export class Path extends React.Component<PathProps> {}
  export class Text extends React.Component<TextProps> {}
  export class G extends React.Component<GProps> {}

  export default Svg;
}

declare module 'react-native-fs' {
  export interface FSStats {
    name: string;
    path: string;
    size: number;
    mode: number;
    ctime: number;
    mtime: number;
    isFile: () => boolean;
    isDirectory: () => boolean;
  }

  export const DocumentDirectoryPath: string;
  export const ExternalDirectoryPath: string;

  export function writeFile(
    filepath: string,
    contents: string,
    encoding?: string
  ): Promise<void>;

  export function readFile(
    filepath: string,
    encoding?: string
  ): Promise<string>;

  export function exists(filepath: string): Promise<boolean>;

  export function stat(filepath: string): Promise<FSStats>;

  export function unlink(filepath: string): Promise<void>;

  export function mkdir(filepath: string): Promise<void>;
}

// Declare image file types
declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.gif';
declare module '*.svg'; 