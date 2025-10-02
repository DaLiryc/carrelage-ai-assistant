# Export Feature Documentation

## Overview

The Export feature allows users to export their tile cutting projects in various formats for sharing, printing, or reference. This functionality is essential for users who need to share project details with contractors, clients, or collaborators.

## Supported Export Formats

The Tile Cutting Guide App supports the following export formats:

1. **PDF**: A comprehensive document containing all project details, including:
   - Room measurements and layout
   - Tile specifications
   - Cutting guide with diagrams
   - Material requirements and cost estimates
2. **JSON**: A machine-readable backup of the entire project, suitable for restoring or transferring projects in the future.
3. **CSV**: A spreadsheet-friendly format containing:
   - Tile quantities and dimensions
   - Material requirements
   - Cost breakdown
   - Project metadata
4. **Image**: Visual representations of:
   - Room layout with tile placement
   - Cutting guide diagrams

## User Flow

1. **Access**: Users can access the Export feature from:
   - The Home screen via the "Export & Share" feature card
   - The Project Detail screen via the Export button
2. **Project Selection**: If accessing from the Home screen, users will be prompted to select a project to export.
3. **Format Selection**: Users can choose their preferred export format (PDF, JSON, CSV, or Image).
4. **Export Process**: The app will generate the selected export format and save or share the file using platform APIs.
5. **Sharing**: After export, users can:
   - Share the file via platform-specific sharing options
   - Save the file to their device
   - View the exported file

## How to Use JSON and CSV Export

- Select a project and choose **JSON** or **CSV** as the export format.
- Tap the export button. The app will generate the file and prompt you to share or save it.
- JSON exports contain all project data for backup or transfer.
- CSV exports are suitable for spreadsheets and contain key project fields and values.

## Platform Considerations

- **iOS/Android**: Uses the native sharing API for distributing exported files (JSON, CSV, PDF, Image).
- **Web**: Provides download links for exported files (where supported).

## Implementation Details

- Export logic is implemented in `src/utils/export/ExportUtils.ts`.
- The export UI is in `src/screens/export/ExportScreen.tsx`.
- The export feature is robust, tested, and provides user feedback for success and errors.

## Future Enhancements

Planned enhancements for the Export feature include:

1. **Additional Formats**: Support for more export formats (e.g., DXF for CAD software)
2. **Enhanced Visuals**: Improved visual representations in exports
3. **Cloud Storage**: Option to save exports to cloud storage services
4. **Direct Printing**: Integration with printing services
5. **Email Integration**: Direct email sending of exports

## Testing

The Export feature has been tested on:
- iOS devices
- Android devices
- Web browsers

Test cases include:
- Exporting projects with various room shapes
- Exporting projects with different tile configurations
- Testing all supported export formats (including JSON and CSV)
- Verifying file integrity and content accuracy

## Troubleshooting

Common issues and solutions:
1. **Export Fails**: Ensure the project has complete data (measurements, tile configuration)
2. **Sharing Issues**: Check device permissions for file sharing
3. **Format Problems**: Verify the app has the necessary permissions to create files

## User Guidance

Tips for users:
1. Complete all project steps before exporting for the most comprehensive export
2. PDF and JSON formats provide the most complete project information
3. Use CSV format for importing into spreadsheet software
4. Image format is best for quick sharing of visual information 