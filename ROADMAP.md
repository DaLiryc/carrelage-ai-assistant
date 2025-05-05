# Tile Cutting Guide App - Roadmap

This file contains the prioritized roadmap and todo list for the Tile Cutting Guide app. It will be updated at each new step completed.

## Current Project Status

The app currently includes:
- Navigation structure with Room Type, Rectangular Room, Irregular Room, Cutting Guide, and Material Estimate screens
- Room measurement and configuration screens
- Tile preview and visualization components
- Cutting Guide with cut calculations and safety tips
- Material Estimate with cost breakdown and waste factor
- Redux store and project slice for centralized state management
- Repository pattern for all project CRUD operations (ProjectRepository)
- Robust input validation and error handling in all flows
- Local storage for project configurations with versioning and migration logic
- Measurement, cutting, and estimate screens now use Redux for project state and provide global error handling
- Navigation and state propagation are robust; project selection and updates are reflected across all screens
- **Project export as JSON and CSV is implemented, tested, documented, and available in the UI**

## Completed Steps
- [x] Add local storage for saving project configurations
- [x] Implement versioning and migration logic for project data
- [x] Integrate Redux for project state management
- [x] Implement robust error handling and user feedback in project management
- [x] Connect measurement, cutting, and estimate screens to Redux
- [x] Add global error handling and user feedback for project state in all screens
- [x] Refactor navigation to always use the current project from Redux unless overridden by params
- [x] Implement and test project export as JSON and CSV
- [x] Update documentation for export options and user flow
- [x] Project actions menu (rename/delete) in project list (web)
- [x] Toast/snackbar feedback for project actions (web)
- [x] Duplicate name validation for create/rename (web)
- [x] Image logo added to Home screen header for branding (web)
- [x] UI/UX improvements for accessibility and branding (web)

## Next High Priority Steps
- [ ] Implement user authentication and cloud sync (optional)
- [ ] Add advanced tile layout patterns (herringbone, diagonal, basketweave)
- [ ] Improve accessibility and add more UI tests
- [ ] Polish UI/UX and add onboarding/help screens

---

**Next up:** Implement user authentication and cloud sync (optional).

## Roadmap and Todo List

### 1. Data Persistence and State Management (High Priority)
- [x] Implement a centralized state management solution (Redux or Context API)
- [x] Create a basic project slice for project configuration, room, and tile data
- [x] Refactor to a repository pattern for all project CRUD operations
- [x] Modularize project management UI (ProjectManagerScreen) using ProjectListItem and RenameProjectModal components for maintainability and reusability
- [x] Add local storage for saving project configurations (with versioning and migration logic)
- [ ] Create functionality to load saved projects
- [ ] Implement proper parameter passing between screens
- [ ] Add project naming and management capabilities

### 2. User Input Validation and Error Handling (High Priority)
- [x] Add input validation for all measurement and configuration screens
- [x] Add input validation for estimate screens
- [x] Add user-friendly error messages for invalid input
- [x] Implement error boundaries to prevent app crashes (ErrorBoundary component integrated at app root)
- [ ] Improve edge case handling (very small/large rooms, unusual dimensions)

### 3. Native Platform Enhancements (Medium Priority)
- [ ] Improve RoomLayoutVisualization for native platforms
- [ ] Optimize the TilePreview component for native devices
- [ ] Ensure consistent user experience across web and native platforms
- [ ] Test and optimize for different screen sizes

### 4. Export and Sharing Functionality (Medium Priority)
- [ ] Implement PDF export for cutting guides
- [ ] Add share functionality for material estimates
- [ ] Create printable versions of room layouts with cutting instructions
- [ ] Add options to email project details

### 5. Advanced Cutting and Layout Features (Medium Priority)
- [ ] Implement more precise calculations for complex patterns
- [ ] Add support for irregular room shapes and obstacles
- [ ] Implement layout optimization to minimize waste
- [ ] Add advanced pattern options (custom patterns, mixed patterns)

### 6. User Experience Improvements (Medium Priority)
- [ ] Add zoom and pan for the tile preview and visualization
- [ ] Implement step-by-step wizard for first-time users
- [ ] Add visual diagrams for complex cuts
- [ ] Improve transitions between screens

### 7. Testing and Quality Assurance (High Priority)
- [ ] Implement unit tests for calculation logic
- [ ] Add integration tests for screen navigation
- [ ] Perform cross-platform testing
- [ ] Set up continuous integration for automated testing

### 8. Documentation and Help Features (Low Priority)
- [ ] Create in-app help documentation
- [ ] Add tooltips for complex features
- [ ] Implement a tutorial mode
- [ ] Create a user manual

### 9. Accessibility Improvements (Medium Priority)
- [ ] Ensure all components are accessible
- [ ] Add screen reader support
- [ ] Improve contrast and text sizes
- [ ] Add alternative text descriptions for visual elements

### 10. Performance Optimization (Low Priority)
- [ ] Optimize canvas rendering for large tile layouts
- [ ] Implement memoization for expensive calculations
- [ ] Reduce bundle size
- [ ] Implement code splitting for faster initial loading

## Platform Setup
- [x] Web platform entry, build, and Firebase integration
- [ ] iOS platform setup (defer until pre-deployment)
- [ ] Android platform setup (defer until pre-deployment)

## Project Management Features
- [x] Project creation, deletion, and detail view
- [x] Project renaming (web): modal dialog, validation, user feedback
- [x] Project actions menu (rename/delete) in project list (web)
- [x] Enhanced feedback (toasts/snackbars) for all actions (web)
- [x] Duplicate name validation for all project actions (web)
- [ ] Unit tests for project management logic (planned)

## UI/UX Improvements
- [x] Improved project list filtering, sorting, and search
- [x] Further enhancements to project management UI (web)
- [x] Image logo and branding in Home screen header (web)
- [x] Accessibility improvements (web)

## Next Steps
- Add or improve unit tests for project management logic.
- Continue with further accessibility and documentation enhancements as needed.
- Defer iOS/Android platform testing until just before deployment.

**Recent Progress:**
- Modularized project management UI: ProjectManagerScreen now uses ProjectListItem and RenameProjectModal components for improved maintainability and testability.
- Implemented cross-platform ErrorBoundary component and integrated it at the app root to catch and display UI errors gracefully.
- Added local storage for project configurations with versioning and migration logic.
