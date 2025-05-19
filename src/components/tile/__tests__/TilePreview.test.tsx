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
  RN.AccessibilityInfo = {
    ...RN.AccessibilityInfo,
    announceForAccessibility: jest.fn(),
  };
  return RN;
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
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with default accessibility props', () => {
    const { getByLabelText } = render(<TilePreview {...defaultProps} />);
    const preview = getByLabelText(/tile pattern preview|custom preview/i);
    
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

    const { getByLabelText } = render(<TilePreview {...customProps} />);
    const preview = getByLabelText(/tile pattern preview|custom preview/i);
    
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
    const { getByLabelText } = render(
      <TilePreview {...defaultProps} onAccessibilityAction={onAccessibilityAction} />
    );
    
    const preview = getByLabelText(/tile pattern preview|custom preview/i);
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

    const { getByLabelText } = render(<TilePreview {...defaultProps} config={invalidConfig} />);
    const preview = getByLabelText(/tile pattern preview|custom preview/i);
    
    expect(preview).toBeTruthy();
    expect(preview.props.accessibilityLabel).toBe('Tile pattern preview');
  });

  it('supports all tile patterns', () => {
    const patterns = ['grid', 'brick', 'herringbone', 'diagonal', 'basketweave'] as const;
    
    patterns.forEach(pattern => {
      const config = { ...mockConfig, pattern };
      const { getByLabelText } = render(<TilePreview {...defaultProps} config={config} />);
      const preview = getByLabelText(/tile pattern preview|custom preview/i);
      
      expect(preview).toBeTruthy();
    });
  });
}); 