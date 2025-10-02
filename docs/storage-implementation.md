# Storage Implementation for Project Configurations

This file documents the local storage implementation for project configurations in the Tile Cutting Guide app.

## Purpose
This module provides robust, cross-platform local storage for user projects, supporting CRUD operations, error handling, and future extensibility.

## Storage Schema
- **ProjectData**: The main data structure for each project. See `src/utils/storage/StorageUtils.ts` for the full interface.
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
The storage implementation includes robust error handling through a custom `StorageError` class:

### Error Types
- `INVALID_PROJECT`: Thrown when project data is invalid (missing required fields).
- `INVALID_ID`: Thrown when an invalid project ID is provided.
- `DUPLICATE_NAME`: Thrown when attempting to create/update a project with a duplicate name.
- `SAVE_FAILED`: Thrown when project save operation fails.
- `GET_FAILED`: Thrown when project retrieval fails.

### Error Handling Strategy
1. **Validation**: All operations validate input data before attempting storage operations.
2. **Custom Errors**: Specific error types help identify the exact cause of failures.
3. **Error Propagation**: Errors are properly propagated to the UI layer for user feedback.
4. **Logging**: All errors are logged with appropriate context for debugging.

## Versioning and Migration
- **Current Version**: `PROJECT_SCHEMA_VERSION = 1`
- **Migration Strategy**: When loading a project, its version is checked and migrated if needed.
- **Migration Process**: 
  1. Check project version
  2. Apply necessary schema updates
  3. Update version number
  4. Save migrated project

## Testing
The storage implementation includes comprehensive unit tests in `src/utils/storage/__tests__/StorageUtils.test.ts`:

### Test Coverage
- Project creation and validation
- Project retrieval and error handling
- Project updates and duplicate name checks
- Project deletion
- Error scenarios and edge cases

### Running Tests
```bash
npm test src/utils/storage/__tests__/StorageUtils.test.ts
```

## Security Considerations
- Only non-sensitive project data is stored in AsyncStorage.
- For sensitive data, use secure storage solutions (e.g., `expo-secure-store`).
- Never store authentication tokens or secrets in AsyncStorage.

## Best Practices
1. **Always use the repository pattern**: Access storage through `ProjectRepository`.
2. **Handle errors appropriately**: Use try/catch blocks and provide user feedback.
3. **Validate data**: Check input data before storage operations.
4. **Use type safety**: Leverage TypeScript interfaces for data validation.
5. **Maintain versioning**: Update schema version when making changes.

## Future Improvements
1. **Offline Support**: Implement robust offline-first storage strategy.
2. **Data Compression**: Add compression for large projects.
3. **Batch Operations**: Support batch updates for better performance.
4. **Data Export**: Add support for exporting/importing project data.
5. **Conflict Resolution**: Implement conflict resolution for concurrent updates.

## Edge Cases and Robustness
- Handles missing or corrupted storage data by returning empty arrays or nulls.
- Deletes associated images when a project is deleted.
- Ensures atomic updates to the projects list.

## References
- `src/utils/storage/StorageUtils.ts`
- `src/utils/ProjectService.ts`
- `src/types/project.d.ts`
- [React Native AsyncStorage Documentation](https://react-native-async-storage.github.io/async-storage/)

---
This documentation will be updated as the storage implementation evolves. 