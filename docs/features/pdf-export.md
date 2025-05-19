# PDF Export Feature

## Overview
The PDF export feature allows users to generate professional PDF documents containing their tile layout projects. The exported PDFs include project details, layout information, cutting guides, and material requirements.

## Features
- Generate PDF documents from project data
- Customizable export options
- Professional formatting with styled sections
- Support for both web and native platforms
- Automatic file management and sharing capabilities

## Implementation Details

### Export Options
The PDF export supports the following options:
- `includeProjectDetails`: Include basic project information
- `includeLayout`: Include layout calculations and statistics
- `includeCuttingGuide`: Include detailed cutting instructions
- `includeMaterialList`: Include material requirements and costs
- `outputFilename`: Custom filename for the exported PDF

### PDF Content Structure
The generated PDF includes the following sections:
1. Project Header
   - Project name
   - Generation date
2. Project Details (optional)
   - Creation and update dates
   - Room type
   - Dimensions or area measurements
3. Layout Details (optional)
   - Total tiles count
   - Whole and cut tiles
   - Wastage percentage
4. Cutting Guide (optional)
   - Detailed instructions for each cut tile
   - Tile dimensions and cut percentages
5. Material Requirements (optional)
   - Tile quantities
   - Grout and adhesive amounts
   - Spacer requirements
   - Total cost

### Technical Implementation
The PDF generation process:
1. Converts project data to HTML using a template
2. Applies CSS styling for professional formatting
3. Uses `expo-print` to generate the PDF
4. Handles file storage and sharing based on platform

### Usage Example
```typescript
const options: ExportOptions = {
  includeProjectDetails: true,
  includeLayout: true,
  includeCuttingGuide: true,
  includeMaterialList: true,
  outputFilename: 'my_project.pdf'
};

const pdfPath = await exportToPDF(project, layoutResult, materialEstimate, options);
```

## Future Improvements
- Add support for custom templates
- Include visual representations of layouts
- Add support for multiple languages
- Implement batch export functionality
- Add watermark options for professional use 