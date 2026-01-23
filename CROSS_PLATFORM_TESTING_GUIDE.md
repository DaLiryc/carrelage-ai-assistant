# Cross-Platform Testing Guide

This guide outlines comprehensive testing procedures for iOS, Android, and Web platforms.

## Testing Checklist

### Platform-Specific Tests

#### iOS
- [ ] Test on physical iPhone device (not just simulator)
- [ ] Test on iPad for tablet layout
- [ ] Verify iOS version compatibility (iOS 15+)
- [ ] Test app backgrounding and foregrounding
- [ ] Verify push notifications (if implemented)
- [ ] Test app store submission flow
- [ ] Validate app store screenshots
- [ ] Test in-app purchase flows (if applicable)
- [ ] Verify safe area insets
- [ ] Test Dynamic Type and Dynamic Island compatibility

#### Android
- [ ] Test on multiple Android devices (Samsung, Pixel, etc.)
- [ ] Test on tablet devices
- [ ] Verify Android version compatibility (API 21+)
- [ ] Test app permissions
- [ ] Verify Google Play submission flow
- [ ] Test different screen densities (mdpi, hdpi, xhdpi, xxhdpi)
- [ ] Test back button behavior
- [ ] Test deep links
- [ ] Test on different Android versions

#### Web
- [ ] Test on multiple browsers (Chrome, Safari, Firefox, Edge)
- [ ] Test responsive design on different screen sizes
- [ ] Test keyboard navigation
- [ ] Test print functionality
- [ ] Test offline behavior
- [ ] Test PWA features (if applicable)

## Functional Testing Areas

### User Authentication
- [ ] Login flow (correct credentials)
- [ ] Login flow (incorrect credentials)
- [ ] Password reset flow
- [ ] Registration flow
- [ ] Social login (if implemented)
- [ ] Session timeout handling

### Project Management
- [ ] Create new project
- [ ] Edit existing project
- [ ] Delete project (with/without confirmation)
- [ ] Duplicate project
- [ ] Project search and filtering
- [ ] Project sorting
- [ ] Save project (autosave)
- [ ] Export project
- [ ] Import project

### Measurement & Configuration
- [ ] Rectangular room measurement
- [ ] L-shaped room measurement
- [ ] Irregular room measurement
- [ ] Custom room shape measurement
- [ ] Tile configuration (width, height, color)
- [ ] Grout width configuration
- [ ] Pattern selection
- [ ] Wall spacing configuration
- [ ] Unit conversion (meters/feet)

### Preview & Visualization
- [ ] Room layout rendering
- [ ] Tile pattern visualization (grid, brick, herringbone, diagonal, basketweave)
- [ ] Zoom functionality
- [ ] Pan functionality
- [ ] Rotate view
- [ ] Toggle between 2D and 3D views (if implemented)

### Material Estimates
- [ ] Tile count calculation
- [ ] Material cost calculation
- [ ] Waste factor adjustment
- [ ] Price updates
- [ ] Currency display

### Cutting Guide
- [ ] Generate cutting guide
- [ ] Display cut tiles
- [ ] Show cut percentages
- [ ] Display safety warnings
- [ ] Print cutting guide
- [ ] Export as PDF

### Export & Sharing
- [ ] Export as PDF
- [ ] Export as JSON
- [ ] Export as CSV
- [ ] Share to email
- [ ] Share to social media
- [ ] Share link generation
- [ ] Copy to clipboard

### Collaboration
- [ ] Add collaborator by email
- [ ] View shared projects
- [ ] Manage permissions (view/edit/admin)
- [ ] Remove collaborator
- [ ] Public/private project toggle

### Error Handling
- [ ] Display user-friendly error messages
- [ ] Provide recovery actions
- [ ] Offline error handling
- [ ] Network error handling
- [ ] Validation error messages

### Accessibility
- [ ] Screen reader support (VoiceOver/TalkBack)
- [ ] Keyboard navigation
- [ ] High contrast mode
- [ ] Font size adjustments
- [ ] Touch target size
- [ ] Semantic labels

### Performance
- [ ] App launch time (< 3s)
- [ ] Navigation smoothness
- [ ] Large tile layout rendering (>1000 tiles)
- [ ] Image loading optimization
- [ ] Memory usage monitoring
- [ ] Bundle size analysis

## Performance Benchmarks

### Startup Time
- iOS: < 2s
- Android: < 2.5s
- Web: < 1.5s

### Navigation Transitions
- Screen transitions: < 300ms
- Modal animations: < 200ms
- Gesture response: < 100ms

### Rendering Performance
- 60 FPS for standard views
- 30+ FPS for complex layouts
- Maximum 10,000 tiles without lag

### Memory Usage
- < 150MB for idle state
- < 200MB during active calculations
- No memory leaks during extended use

## Known Issues to Test

### Edge Cases
- [ ] Zero or negative room dimensions
- [ ] Extremely large rooms (>100m)
- [ ] Very small rooms (<0.5m)
- [ ] Non-standard tile sizes
- [ ] Very thin grout lines
- [ ] Multiple grout colors in one project
- [ ] Complex irregular room shapes
- [ ] Internet connection loss during calculation
- [ ] Background app with unsaved changes

### Platform Quirks
- [ ] iOS: Safe area handling on different devices
- [ ] iOS: Keyboard behavior (accessory view)
- [ ] iOS: Status bar appearance
- [ ] Android: Back button handling on navigation bar vs device back button
- [ ] Android: Different Android versions and skins
- [ ] Web: Safari-specific CSS issues
- [ ] Web: IE/Edge compatibility

## Testing Tools

### iOS
- Xcode 15+ (or latest)
- TestFlight for beta testing
- iOS Simulator (various devices)
- Physical devices: iPhone SE, iPhone 13, iPhone 14 Pro, iPad Pro, iPad Air

### Android
- Android Studio (latest)
- Android Emulator (various API levels)
- Physical devices: Samsung Galaxy S23, Google Pixel 7, Motorola Edge, various tablets
- Firebase Test Lab for real device testing

### Web
- Chrome DevTools
- Responsive Design Mode in browser dev tools
- Lighthouse for performance analysis
- BrowserStack for cross-browser testing
- Accessibility testing tools (axe DevTools)

## Manual Testing Steps

### Smoke Testing
1. Launch app
2. Log in with test account
3. Navigate through all main screens
4. Create a new project
5. Complete full measurement → config → preview → estimate flow
6. Export project
7. Log out
8. Close app
9. Relaunch and verify saved data persists

### Critical Path Testing
1. Create project → Add measurements → Generate cutting guide
2. Create project → Add measurements → Share with collaborator
3. Create project → Add measurements → Export as PDF → Share
4. Open shared project → Make edits → Verify changes sync
5. Test error scenarios (invalid input, network errors)
6. Test accessibility (screen reader, keyboard navigation)
7. Test offline behavior (enable airplane mode)

### Regression Testing
After each update, retest:
- Previous critical path flows
- All previously fixed issues
- Performance benchmarks
- Platform-specific bugs

## Pre-Submission Checklist

### iOS App Store
- [ ] Build production IPA
- [ ] Test with TestFlight
- [ ] Verify all metadata (title, description, keywords)
- [ ] Prepare screenshots (6.5" and 5.5" devices)
- [ ] Create app preview video (15-30s)
- [ ] Review app store guidelines
- [ ] Verify privacy policy URL
- [ ] Test in-app purchases (if applicable)
- [ ] Remove all debug code
- [ ] Optimize app size (< 200MB preferred)

### Google Play Store
- [ ] Build production AAB
- [ ] Test with internal testing track
- [ ] Verify all metadata (title, description, screenshots)
- [ ] Prepare screenshots (phone and tablet)
- [ ] Create store listing video (30s-2min)
- [ ] Review Play Console policy compliance
- [ ] Set content rating
- [ ] Optimize APK size
- [ ] Test on different Android versions

## Automation Tests (CI/CD)

### Unit Tests
- [ ] Run `npm test` with coverage
- [ ] Target 80%+ code coverage
- [ ] Run `npm run test:watch` during development
- [ ] Add tests for new features

### Integration Tests
- [ ] Run `npm run test:integration`
- [ ] Test navigation flows
- [ ] Test complete workflows
- [ ] Test error recovery

### Linting
- [ ] Run ESLint check
- [ ] Run TypeScript type checking
- [ ] Fix all linting errors before commit
- [ ] Enforce consistent code style

### Build Verification
- [ ] iOS: Build without errors (`xcodebuild`)
- [ ] Android: Build without errors (`./gradlew build`)
- [ ] Web: Build without errors (`npm run build-web`)
- [ ] Verify bundle size
- [ ] Run `expo start` and test development build

## Issues Tracking

### Critical (Block Release)
- Any app crashes
- Data loss issues
- Security vulnerabilities
- Performance issues affecting core functionality

### High (Fix Before Release)
- Visual bugs
- Navigation issues
- Feature not working as expected
- Performance degradation
- Accessibility issues

### Medium (Can Ship with Known Issue)
- Minor UI polish
- Non-critical edge cases
- Low-priority feature requests
- Documentation improvements

### Low (Post-Release)
- Nice-to-have features
- Code refactoring
- Enhanced animations
- Additional test coverage

## Test Reports

### Daily Standup
- Tests run yesterday
- Tests passed/failed
- Issues discovered
- Issues fixed

### Weekly Summary
- Total tests run
- Pass rate target: >95%
- Performance benchmarks
- Critical bugs found
- Platform-specific issues

### Release Candidate
- All tests pass
- No critical bugs
- Performance meets benchmarks
- Documentation complete
- Ready for app store submission
