# UI/UX Specifications

## App Flow

```mermaid
graph TD
    A[Launch App] --> B{Room Type}
    B -->|Rectangular| C[Quick Measure]
    B -->|Irregular| D[Advanced Measure]
    C --> E[Tile Config]
    D --> E
    E --> F[Layout Preview]
    F --> G[Export Options]
```

## Screen Specifications

### 1. Room Measurement

#### Room Type Selection
- Clean, visual selection between rectangular and irregular rooms
- Large, touchable cards with illustrations
- Quick start guide overlay for first-time users

#### Camera Interface
```
+-----------------+
|  ⚙️     📏     ❓ |
|                 |
|   [ Camera ]    |
|                 |
|   Reference     |
|   Object Guide  |
|                 |
| [Capture] [♻️]  |
+-----------------+
```

**Features:**
- Grid overlay for alignment
- Reference object placement guide
- Multiple angle indicator
- Real-time edge detection visualization
- Undo/redo capability

### 2. Tile Configuration

#### Tile Selection
```
+------------------+
| [□] [▭] [⬡]     |
|                 |
| Size: ____ cm   |
| Pattern: [▼]    |
|                 |
| Spacing: __ mm  |
| Cost: ___/m²    |
|                 |
| [Preview] [Save]|
+------------------+
```

**Input Fields:**
- Tile shape selector with visual preview
- Dimension inputs with unit toggle
- Pattern selection with thumbnail previews
- Spacing configuration with visual guide
- Cost calculator with total estimation

### 3. Layout Preview

#### Interactive Viewer
```
+------------------+
| 🔍 ↹ 📏          |
|                 |
|   [Layout]      |
|                 |
| Stats | Cuts    |
|                 |
| [Export] [Edit] |
+------------------+
```

**Features:**
- Pinch-to-zoom
- Pan navigation
- Tile highlighting
- Cut piece identification
- Real-time statistics

### 4. Export & Documentation

#### Export Options
```
+------------------+
| Format:         |
| [PDF] [PNG] [CSV]|
|                 |
| Include:        |
| ☑️ Layout        |
| ☑️ Cut Guide     |
| ☑️ Materials     |
| ☑️ Cost Report   |
|                 |
| [Share] [Save]  |
+------------------+
```

## Interaction Patterns

### 1. Gestures
- Double-tap to zoom
- Pinch to zoom in/out
- Two-finger rotation for layout adjustment
- Long press for detailed tile information
- Swipe between multiple photos

### 2. Visual Feedback
- Color coding for cut tiles
- Progress indicators for processing
- Success/error animations
- Loading states
- Haptic feedback for important actions

### 3. Error Prevention
- Validation overlays
- Guided measurement steps
- Confirmation dialogs for destructive actions
- Auto-save functionality
- Undo/redo support

## Accessibility

### 1. Visual Accessibility
- High contrast mode
- Adjustable text size
- Color blind friendly patterns
- Screen reader support
- Clear iconography

### 2. Input Methods
- Voice commands for measurements
- Alternative input methods
- Keyboard navigation support
- Large touch targets
- Adjustable sensitivity

## Style Guide

### Colors
```css
--primary: #007AFF;
--secondary: #5856D6;
--success: #34C759;
--warning: #FF9500;
--error: #FF3B30;
--background: #FFFFFF;
--text-primary: #000000;
--text-secondary: #8E8E93;
```

### Typography
```css
--font-heading: -apple-system-headline;
--font-body: -apple-system;
--font-mono: 'SF Mono';

--size-heading: 24px;
--size-subheading: 18px;
--size-body: 16px;
--size-caption: 14px;
```

### Components

#### Buttons
```css
.primary-button {
    height: 44px;
    border-radius: 22px;
    padding: 0 20px;
    background: var(--primary);
    color: white;
}

.secondary-button {
    height: 44px;
    border-radius: 22px;
    padding: 0 20px;
    border: 2px solid var(--primary);
    color: var(--primary);
}
```

#### Input Fields
```css
.text-input {
    height: 40px;
    border-radius: 8px;
    padding: 0 12px;
    border: 1px solid var(--text-secondary);
}

.number-input {
    height: 40px;
    width: 80px;
    text-align: right;
    font-variant-numeric: tabular-nums;
}
```

## Animation Specifications

### Transitions
- Page transitions: 300ms ease-in-out
- Modal presentations: 400ms spring
- Button feedback: 100ms ease
- Error shakes: 300ms ease-in-out
- Progress indicators: 1500ms linear infinite

### Loading States
- Skeleton screens for data loading
- Progressive image loading
- Incremental layout rendering
- Background processing indicators
- Pull-to-refresh animations
