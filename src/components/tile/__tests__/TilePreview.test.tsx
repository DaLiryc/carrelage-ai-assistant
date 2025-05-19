/**
 * TilePreview.test.tsx
 * Test suite for the TilePreview component, focusing on accessibility features and pattern rendering.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import TilePreview from '../TilePreview';

// Mock AccessibilityInfo
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    AccessibilityInfo: {
      ...RN.AccessibilityInfo,
      announceForAccessibility: jest.fn(),
    },
  };
});

describe('TilePreview', () => {
  const mockConfig = {
    pattern: 'grid' as const,
    tileColor: '#ffffff',
    groutColor: '#000000',
    tileWidth: '30',
    tileHeight: '30',
    groutWidth: '2',
  };

  const defaultProps = {
    config: mockConfig,
    width: 300,
    height: 300,
    testID: 'tile-preview',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with default accessibility props', () => {
    const { getByTestId } = render(<TilePreview {...defaultProps} />);
    const preview = getByTestId('tile-preview');
    
    expect(preview).toBeTruthy();
    expect(preview.props.accessibilityLabel).toBe('Tile pattern preview');
    expect(preview.props.accessibilityHint).toBe('Shows how your selected tile pattern will look');
  });

  it('renders with custom accessibility props', () => {
    const customProps = {
      ...defaultProps,
      accessibilityLabel: 'Custom preview',
      accessibilityHint: 'Custom hint',
    };

    const { getByTestId } = render(<TilePreview {...customProps} />);
    const preview = getByTestId('tile-preview');
    
    expect(preview.props.accessibilityLabel).toBe('Custom preview');
    expect(preview.props.accessibilityHint).toBe('Custom hint');
  });

  it('announces pattern changes to screen readers', () => {
    const { rerender } = render(<TilePreview {...defaultProps} />);
    
    // Change pattern
    const newConfig = {
      ...mockConfig,
      pattern: 'herringbone' as const,
    };
    
    rerender(<TilePreview {...defaultProps} config={newConfig} />);
    
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
      expect.stringContaining('Pattern changed to herringbone')
    );
  });

  it('handles accessibility actions', () => {
    const onAccessibilityAction = jest.fn();
    const { getByTestId } = render(
      <TilePreview {...defaultProps} onAccessibilityAction={onAccessibilityAction} />
    );
    
    const preview = getByTestId('tile-preview');
    fireEvent(preview, 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    
    expect(onAccessibilityAction).toHaveBeenCalledWith(
      expect.objectContaining({
        nativeEvent: { actionName: 'activate' },
      })
    );
  });

  it('renders invalid dimensions gracefully', () => {
    const invalidConfig = {
      ...mockConfig,
      tileWidth: 'invalid',
      tileHeight: 'invalid',
    };

    const { getByTestId } = render(<TilePreview {...defaultProps} config={invalidConfig} />);
    const preview = getByTestId('tile-preview');
    
    expect(preview).toBeTruthy();
    expect(preview.props.accessibilityLabel).toBe('Tile pattern preview');
  });

  it('supports all tile patterns', () => {
    const patterns = ['grid', 'brick', 'herringbone', 'diagonal', 'basketweave'] as const;
    
    patterns.forEach(pattern => {
      const config = { ...mockConfig, pattern };
      const { getByTestId } = render(<TilePreview {...defaultProps} config={config} />);
      const preview = getByTestId('tile-preview');
      
      expect(preview).toBeTruthy();
    });
  });
}); 