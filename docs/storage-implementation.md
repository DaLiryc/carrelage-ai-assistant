# Storage Implementation for Project Configurations

This file documents the local storage implementation for project configurations in the Tile Cutting Guide app.

## Purpose
This module provides robust, cross-platform local storage for user projects, supporting CRUD operations, error handling, and future extensibility.

## Storage Schema
- **ProjectData**: The main data structure for each project. See `src/utils/storage/StorageUtils.ts` and `src/types/project.d.ts` for the full interface.
- **Storage Keys**:
  - `tile_cutting_app_projects`: Array of all saved projects.
  - `tile_cutting_app_current_project`: ID of the currently active project.

## CRUD Operations
All project CRUD operations are routed through the ProjectRepository (`src/utils/ProjectService.ts`), which uses the following utility functions:
- `saveProject(project: ProjectData)`: Save or update a project.
- `getProject(projectId: string)`: Retrieve a project by ID.
- `getAllProjects()`: Retrieve all projects.
- `deleteProject(projectId: string)`: Delete a project and its associated images.
- `getCurrentProject()`: Retrieve the current project.

## Error Handling
- All storage operations use try/catch blocks and log errors to the console.
- User-facing error messages are handled at the UI layer.
- If a project or image cannot be found or deleted, the operation fails gracefully.

## Versioning and Migration
- **Current Status**: The `ProjectData` schema does not yet include a `version` field.
- **Recommendation**: Add a `version` field to `ProjectData` and implement migration logic in `saveProject` and `getProject` to handle future schema changes.
- **Migration Strategy**: When loading a project, check its version and migrate fields as needed before returning to the app.

## Security Considerations
- Only non-sensitive project data is stored in AsyncStorage.
- For sensitive data, use secure storage solutions (e.g., `expo-secure-store`).
- Never store authentication tokens or secrets in AsyncStorage.

## Edge Cases and Robustness
- Handles missing or corrupted storage data by returning empty arrays or nulls.
- Deletes associated images when a project is deleted.
- Ensures atomic updates to the projects list.

## Testing
- Unit tests should cover all CRUD operations, including error and edge cases.
- Test migration logic when schema changes are introduced.

## References
- `src/utils/storage/StorageUtils.ts`
- `src/utils/ProjectService.ts`
- `src/types/project.d.ts`
- [React Native AsyncStorage Documentation](https://react-native-async-storage.github.io/async-storage/)

---
This documentation will be updated as the storage implementation evolves. 