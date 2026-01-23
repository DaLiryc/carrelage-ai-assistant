# iOS App Store Submission Guide

Complete guide for submitting Tile Cutting Guide app to Apple App Store.

## Prerequisites

Before starting submission process, ensure you have:

### Developer Account
- [ ] Active Apple Developer Program membership ($99/year)
- [ ] Team Agent installed
- [ ] Two-factor authentication enabled
- [ ] Payment information up to date

### App Requirements
- [ ] App ID created in App Store Connect
- [ ] Bundle identifier configured (e.g., com.daLiryc.tilecuttingguide)
- [ ] Team ID added to Apple Developer account
- [ ] Certificates, Identifiers & Profiles access configured

### Technical Requirements
- [ ] Xcode 15+ installed (or latest)
- [ ] macOS 14+ (Sonoma or later)
- [ ] Command Line Tools installed
- [ ] CocoaPods installed
- [ ] Expo EAS configured (if using Expo)

### App Assets
- [ ] App icon (1024x1024 px minimum)
- [ ] Launch images (various sizes for iPhone and iPad)
- [ ] App preview video (15-30 seconds)
- [ ] Screenshots (6.5" and 5.5" iPhone)
- [ ] iPad screenshots (1024x768 px)
- [ ] Privacy policy URL hosted
- [ ] Support URL (optional but recommended)
- [ ] Marketing URL (optional)

## Pre-Submission Checklist

### App Metadata
- [ ] App Name: "Tile Cutting Guide"
- [ ] Subtitle: "Tile Layout & Cutting Planner"
- [ ] Bundle ID: com.daLiryc.tilecuttingguide
- [ ] SKU: TILECUTTINGGUIDE001
- [ ] Version: 1.0.0
- [ ] Build Number: 1

### Category & Compatibility
- [ ] Primary Category: Utilities
- [ ] Secondary Category: Lifestyle
- [ ] Age Rating: 4+
- [ ] Platforms: iOS (iPhone + iPad)
- [ ] Minimum iOS Version: 15.0
- [ ] Required Device Capabilities: None
- [ ] Supported Devices: iPhone + iPad Universal

### Description (170 characters max for short description)
```
Tile Cutting Guide helps you plan your tiling projects with precise material calculations and cutting guides. Create layouts for any room shape, visualize tile patterns, and share projects with collaborators.

Features:
- Accurate tile calculations with waste factor
- Multiple room shapes (rectangular, L-shaped, irregular)
- 5+ tile patterns (grid, brick, herringbone, diagonal, basketweave)
- Material cost estimation (tiles, grout, adhesive)
- Cutting guide with safety tips
- Project export (PDF, JSON, CSV)
- Collaboration features (share with contractors)
```

### Keywords (100 characters max, comma-separated)
```
tile cutting, tiling, floor layout, tile calculator, home improvement, renovation, construction, material estimator, grout calculator, adhesive, tile patterns, herringbone, brick pattern
```

### Screenshots (iPhone 6.5")
Required sizes for all devices:
- [ ] iPhone 6.5" (750x1334) x2
- [ ] iPhone 6.5" (750x1334) x3
- [ ] iPhone 6.5" (750x1334) x4
- [ ] iPhone 6.5" (750x1334) x5
- [ ] iPhone 6.7" (1290x2796) x1
- [ ] iPhone 6.7" (1290x2796) x2

### Screenshots (iPad)
Required sizes for all iPad models:
- [ ] iPad Pro 12.9" (2048x2732) x1
- [ ] iPad Pro 12.9" (2048x2732) x2
- [ ] iPad Pro 12.9" (2048x2732) x3

### Launch Images
Required minimum sizes:
- [ ] iPhone 20 Pro (1284x2778)
- [ ] iPhone 14 Pro (1320x2800)
- [ ] iPhone 13 Pro & Mini (1278x2778)
- [ ] iPhone 12, 11 Pro (1170x2532)
- [ ] iPad Pro (2048x2732)
- [ ] iPad Air (1536x2048)

## Testing Before Submission

### TestFlight Testing (Minimum 2 days before submitting)
- [ ] Install TestFlight on multiple iOS devices
- [ ] Create internal testing group (up to 100 testers)
- [ ] Upload build to TestFlight
- [ ] Invite team members to test
- [ ] Test all major features:
  - [ ] User authentication (login, registration, logout)
  - [ ] Project CRUD operations
  - [ ] Room measurements (all shapes)
  - [ ] Tile configuration (all patterns)
  - [ ] Preview generation
  - [ ] Material calculations
  - [ ] Cutting guide generation
  - [ ] Export functionality (PDF, JSON, CSV)
  - [ ] Sharing (email, social media, clipboard)
  - [ ] Collaboration features
  - [ ] App Store navigation
  - [ ] Settings and preferences
  - [ ] Help and tutorials
- [ ] Test on different iOS versions (15, 16, 17 if supported)
- [ ] Test on iPad (landscape/portrait rotation)
- [ ] Test offline functionality
- [ ] Test with poor network conditions
- [ ] Test error recovery scenarios
- [ ] Test accessibility (VoiceOver)
- [ ] Verify in-app purchases (if implemented)
- [ ] Test app lifecycle (backgrounding, force quit)
- [ ] Verify no crashes or freezes
- [ ] Test launch time (< 2s target)
- [ ] Test memory usage (< 150MB idle, < 200MB active)

### Device-Specific Testing
- [ ] iPhone SE (small screen, 4.7")
- [ ] iPhone 13 (notch, 6.1")
- [ ] iPhone 14 Pro (Dynamic Island, 6.7")
- [ ] iPhone 14 (Dynamic Island, 6.1")
- [ ] iPad Pro 12.9" (large tablet)
- [ ] iPad Air (medium tablet)
- [ ] Test portrait and landscape orientations

### Edge Cases to Test
- [ ] Very large rooms (100m x 100m)
- [ ] Very small rooms (0.5m x 0.5m)
- [ ] Zero dimensions
- [ ] Non-standard tile sizes
- [ ] Complex irregular rooms
- [ ] Maximum tiles (>10,000)
- [ ] Internet connection drops during calculation
- [ ] Memory pressure scenarios

### Performance Validation
- [ ] App startup time < 2s
- [ ] Screen transitions < 300ms
- [ ] 10,000 tile layout renders at 30+ FPS
- [ ] No memory leaks (run for 1+ hour and check Instruments)
- [ ] Battery drain acceptable
- [ ] CPU usage during calculations is optimized

### Accessibility Testing
- [ ] VoiceOver navigation works correctly
- [ ] All elements have proper accessibility labels
- [ ] Dynamic Type text reads correctly
- [ ] Adjust text size in Settings
- [ ] High contrast mode works
- [ ] Reduced Motion mode works
- [ ] Switch Control works
- [ ] Touch targets are at least 44x44 points

## Build Process

### Using Expo EAS Build
If using Expo EAS:

```bash
# Install EAS CLI if not already installed
npm install -g eas-cli

# Configure app.json with app information
# Ensure bundle identifier matches App Store Connect
# Ensure version and build numbers are correct

# Configure build profile
eas build:configure --platform ios --profile production

# Build for TestFlight
eas build --platform ios --profile production

# Submit to App Store
eas submit --platform ios --latest
```

### Using Xcode
If using standalone Xcode:

```bash
# Open project in Xcode
open ios/

# Select build scheme: TileCuttingGuide
# Select generic iOS device

# Product > Archive
# Wait for archive to complete

# Window > Organizer
# Select the archive
# Click "Distribute App"
# Select "App Store Connect"
# Follow wizard to upload
# Wait for processing and validation
```

## App Store Connect Submission

### 1. Create App Record
- [ ] Log in to App Store Connect
- [ ] Click "My Apps"
- [ ] Click "+" to create new app
- [ ] Select "iOS App"
- [ ] Fill in basic info:
  - Platform: iOS
  - Name: Tile Cutting Guide
  - Primary Language: English
  - Bundle ID: com.daLiryc.tilecuttingguide
  - SKU: TILECUTTINGGUIDE001
- [ ] Click "Continue"

### 2. Pricing and Availability
- [ ] Select "Free" distribution
- [ ] Select availability date (set to today or specific date)
- [ ] Select price tiers (only needed for paid apps)
- [ ] Click "Continue"

### 3. App Information
- [ ] Upload app icon (1024x1024 px, no transparency)
- [ ] Upload screenshots in order (iPhone 6.5" then iPad)
- [ ] Fill in app details:
  - Name: Tile Cutting Guide
  - Subtitle: Tile Layout & Cutting Planner
  - Description: (paste 170-char description)
  - Keywords: (paste comma-separated list)
  - Support URL: https://your-support-site.com (optional)
  - Marketing URL: https://your-website.com (optional)
  - Privacy Policy URL: https://your-site.com/privacy
- [ ] Select category: Utilities (or Lifestyle as secondary)
- [ ] Select age rating: 4+
- [ ] Review all information
- [ ] Click "Save"

### 4. Size and Pricing
- [ ] Bundle ID auto-filled
- [ ] Verify SKU: TILECUTTINGGUIDE001
- [ ] Version 1.0.0
- [ ] Build 1
- [ ] Review size report (should be < 200MB for good user experience)
- [ ] Click "Continue"

### 5. Upload Build
- [ ] Click "Choose File"
- [ ] Select the .ipa file from EAS build or Xcode archive
- [ ] Wait for upload to complete
- [ ] Verify no warnings or errors

### 6. Submit for Review
- [ ] Review all information one more time
- [ ] Check for any warnings or issues
- [ ] Click "Submit for Review"
- [ ] Wait for email confirmation

## Post-Submission

### Review Process
- [ ] Apple will review within 24-48 hours (typical)
- [ ] Monitor App Store Connect for status changes
- [ ] Check for "In Review", "Waiting for Review", "Pending Release", "Approved", or "Rejected"

### If Approved
- [ ] Set release date (immediately or schedule)
- [ ] Add release notes:
  ```
  Version 1.0.0

  What's New:
  - Full collaboration features for sharing projects with contractors
  - Enhanced design system with consistent colors and typography
  - Comprehensive unit and integration tests
  - Material estimate sharing to email and social media
  - Improved performance and edge case handling
  - Cross-platform testing completed

  Fixes:
  - Dependency version conflicts resolved
  - Minor bug fixes and improvements
  ```
- [ ] Make available in all countries (or select specific)
- [ ] Click "Release"

### If Rejected
- [ ] Review rejection reason carefully
- [ ] Fix the issue
- [ ] Create new build
- [ ] Upload and resubmit
- [ ] Common rejection reasons:
  - Metadata issues
  - Guideline violations
  - Crashes or bugs
  - Inappropriate content

## Launch Day Checklist

### Immediately After Approval
- [ ] App appears in App Store
- [ ] Download and verify on fresh device
- [ ] Test IAP (if applicable)
- [ ] Test deep linking
- [ ] Share on social media
- [ ] Update website with app store badge
- [ ] Send to email list or newsletter

### Monitoring First 48 Hours
- [ ] Check crash reports in App Store Connect
- [ ] Monitor user reviews and ratings
- [ ] Respond to reviews (both positive and negative)
- [ ] Check for any immediate bugs reported
- [ ] Have hotfix ready if critical issues found

## Support Infrastructure

### Documentation
- [ ] User guide published on website
- [ ] FAQ page created
- [ ] Tutorial videos published
- [ ] Contact information available
- [ ] Privacy policy accessible
- [ ] Terms of service available

### Support Channels
- [ ] Support email configured (support@yourdomain.com)
- [ ] Response time SLA: 24-48 hours
- [ ] Ticket system ready (or direct email)
- [ ] Social media accounts active (Twitter/X, Facebook, Instagram)
- [ ] Monitor Reddit and forums for discussions

## Version Planning

### Version 1.0.0 (Initial Release)
- Core features complete
- Collaboration features
- Design system implemented
- Comprehensive testing
- Cross-platform support

### Future Versions (Roadmap)
- v1.1.0: Pattern comparison view, advanced visualizations
- v1.2.0: AR preview, additional tile types
- v2.0.0: Contractor mode, client management
- v2.1.0: Project templates, bulk operations

## Compliance

### App Store Guidelines
- [ ] Human Interface Guidelines followed
- [ ] App Store Review Guidelines followed
- [ ] Design guidelines (Human Interface) followed
- [ ] No hidden features
- [ ] No test data in production build
- [ ] Proper error handling
- [ ] Privacy policy accessible
- [ ] No collecting unnecessary user data
- [ ] Clear in-app purchase descriptions

### Privacy Policy
- [ ] Explicit data collection purposes
- [ ] Data usage and storage
- [ ] User rights and controls
- [ ] Data sharing policies
- [ ] Third-party services used
- [ ] Contact information
- [ ] Compliance with GDPR/CCPA/COPPA

## Troubleshooting

### Common Submission Issues
- **Build too large**: Optimize assets, use asset catalog, remove unused dependencies
- **Metadata rejected**: Ensure all required fields are filled, description within character limits
- **Screenshots wrong size**: Use exact required dimensions, check for safe area
- **Icon rejected**: Must be 1024x1024, no transparency, proper format
- **Crash on review devices**: Test on multiple devices, use crash reporting

### Getting Help
- [ ] Apple Developer Forums: https://developer.apple.com/forums/
- [ ] Apple Support: https://developer.apple.com/contact/
- [ ] WWDC sessions and videos
- [ ] App Store Connect Help: Built-in help button in interface

## Success Metrics
Track these metrics after launch:
- Daily downloads
- Active users (DAU)
- Retention rate
- App store rating (target 4.0+)
- Crash-free users (target >99%)
- Conversion rate (downloads to active users)
- Session duration
- Top used features

## Post-Launch Plan
- Week 1: Monitor for critical issues, respond to reviews
- Week 2: Gather user feedback, plan v1.0.1
- Week 3: Implement v1.0.1 based on feedback
- Month 1: Analyze metrics, plan v1.1.0
- Month 2-3: Continue feature development based on usage data
