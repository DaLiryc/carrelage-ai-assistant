/**
 * ExportUtils.ts
 * Utilities for exporting project data in various formats (PDF, JSON, CSV).
 * Now includes JSON and CSV export for project backup and sharing.
 */
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import { ProjectData } from '../storage/StorageUtils';
import { LayoutResult } from '../calculations/LayoutOptimizer';
import { MaterialEstimate } from '../calculations/MaterialCalculator';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/**
 * Export options for PDF generation
 */
export interface ExportOptions {
  includeLayout: boolean;
  includeCuttingGuide: boolean;
  includeMaterialList: boolean;
  includeProjectDetails: boolean;
  outputFilename?: string;
}

/**
 * Generate HTML content for PDF export
 */
function generatePDFContent(
  project: ProjectData,
  layoutResult: LayoutResult,
  materialEstimate: MaterialEstimate,
  options: ExportOptions
): string {
  let content = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${project.name} - Tile Cutting Guide</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
          }
          h1, h2, h3 {
            color: #2196F3;
          }
          .section {
            margin-bottom: 30px;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 5px;
          }
          .info-grid {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 10px;
            margin: 10px 0;
          }
          .label {
            font-weight: bold;
          }
          .value {
            color: #666;
          }
          .cut-tile {
            margin: 10px 0;
            padding: 10px;
            background: #f5f5f5;
            border-radius: 5px;
          }
          .material-item {
            display: flex;
            justify-content: space-between;
            padding: 5px 0;
            border-bottom: 1px solid #eee;
          }
          .total {
            font-weight: bold;
            margin-top: 10px;
            padding-top: 10px;
            border-top: 2px solid #2196F3;
          }
        </style>
      </head>
      <body>
        <h1>${project.name}</h1>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
  `;

  if (options.includeProjectDetails) {
    content += `
      <div class="section">
        <h2>Project Details</h2>
        <div class="info-grid">
          <span class="label">Created:</span>
          <span class="value">${new Date(project.createdAt).toLocaleDateString()}</span>
          <span class="label">Updated:</span>
          <span class="value">${new Date(project.updatedAt).toLocaleDateString()}</span>
          <span class="label">Room Type:</span>
          <span class="value">${project.roomType}</span>
    `;

    if ('width' in project.dimensions && 'length' in project.dimensions) {
      content += `
          <span class="label">Dimensions:</span>
          <span class="value">${project.dimensions.width} x ${project.dimensions.length} ${project.unit}</span>
      `;
    } else if ('area' in project.dimensions) {
      content += `
          <span class="label">Area:</span>
          <span class="value">${project.dimensions.area} square ${project.unit}</span>
          <span class="label">Perimeter:</span>
          <span class="value">${project.dimensions.perimeter} ${project.unit}</span>
      `;
    }

    content += `
        </div>
      </div>
    `;
  }

  if (options.includeLayout && layoutResult) {
    content += `
      <div class="section">
        <h2>Layout Details</h2>
        <div class="info-grid">
          <span class="label">Total Tiles:</span>
          <span class="value">${layoutResult.totalTiles}</span>
          <span class="label">Whole Tiles:</span>
          <span class="value">${layoutResult.wholeTiles}</span>
          <span class="label">Cut Tiles:</span>
          <span class="value">${layoutResult.cutTiles}</span>
          <span class="label">Wastage:</span>
          <span class="value">${layoutResult.wastagePercentage.toFixed(2)}%</span>
        </div>
      </div>
    `;
  }

  if (options.includeCuttingGuide && layoutResult) {
    content += `
      <div class="section">
        <h2>Cutting Guide</h2>
    `;

    const cutTiles = layoutResult.tiles.filter(tile => tile.isCut);
    cutTiles.forEach((tile, index) => {
      content += `
        <div class="cut-tile">
          <h3>Tile ${index + 1}</h3>
          <div class="info-grid">
            <span class="label">ID:</span>
            <span class="value">${tile.id}</span>
            <span class="label">Cut Percentage:</span>
            <span class="value">${tile.cutPercentage?.toFixed(2)}%</span>
            <span class="label">Dimensions:</span>
            <span class="value">${tile.width.toFixed(2)} x ${tile.height.toFixed(2)} ${project.unit}</span>
          </div>
        </div>
      `;
    });

    content += `
      </div>
    `;
  }

  if (options.includeMaterialList && materialEstimate) {
    content += `
      <div class="section">
        <h2>Material Requirements</h2>
        <div class="material-item">
          <span>Tiles</span>
          <span>${materialEstimate.tiles.totalCount} (${materialEstimate.tiles.boxesNeeded} boxes)</span>
        </div>
        <div class="material-item">
          <span>Grout</span>
          <span>${materialEstimate.grout.weightKg.toFixed(2)} kg (${materialEstimate.grout.bagsNeeded} bags)</span>
        </div>
        <div class="material-item">
          <span>Adhesive</span>
          <span>${materialEstimate.adhesive.weightKg.toFixed(2)} kg (${materialEstimate.adhesive.bagsNeeded} bags)</span>
        </div>
        <div class="material-item">
          <span>Spacers</span>
          <span>${materialEstimate.spacers.count} (${materialEstimate.spacers.packsNeeded} packs)</span>
        </div>
        <div class="material-item total">
          <span>Total Cost</span>
          <span>$${materialEstimate.totalCost.toFixed(2)}</span>
        </div>
      </div>
    `;
  }

  content += `
      </body>
    </html>
  `;

  return content;
}

/**
 * Export a project to PDF
 * @param project The project data
 * @param layoutResult The layout calculation result
 * @param materialEstimate The material estimate
 * @param options Export options
 * @returns Promise resolving to the path of the exported PDF
 */
export async function exportToPDF(
  project: ProjectData,
  layoutResult: LayoutResult,
  materialEstimate: MaterialEstimate,
  options: ExportOptions
): Promise<string> {
  try {
    // Generate HTML content
    const htmlContent = generatePDFContent(project, layoutResult, materialEstimate, options);

    // Generate PDF using expo-print
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      width: 612, // US Letter width in points
      height: 792, // US Letter height in points
    });

    // If we're on web, return the URI directly
    if (Platform.OS === 'web') {
      return uri;
    }

    // For native platforms, move the file to the appropriate directory
    const timestamp = new Date().getTime();
    const filename = options.outputFilename || `tile_layout_${project.name}_${timestamp}.pdf`;
    const destPath = Platform.OS === 'ios'
      ? `${RNFS.DocumentDirectoryPath}/${filename}`
      : `${RNFS.ExternalDirectoryPath}/${filename}`;

    // Move the file to the destination
    await RNFS.moveFile(uri, destPath);

    return destPath;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

/**
 * Share the exported file
 * @param filePath Path to the file to share
 * @returns Promise resolving when the share dialog is displayed
 */
export async function shareExportedFile(filePath: string): Promise<void> {
  // This is a placeholder implementation
  // In a real implementation, we would use a library like react-native-share
  // to display the share dialog
  
  // For now, we'll just log the file path
  console.log(`File ready to share: ${filePath}`);
  
  // In a real implementation, we would do something like:
  // import Share from 'react-native-share';
  // 
  // const options = {
  //   title: 'Share Tile Layout',
  //   url: `file://${filePath}`,
  //   type: 'application/pdf',
  // };
  // 
  // await Share.open(options);
}

/**
 * Export a project as JSON
 * @param project The project data
 * @param outputFilename Optional output filename
 * @returns Promise resolving to the path of the exported JSON file
 */
export async function exportToJSON(
  project: ProjectData,
  outputFilename?: string
): Promise<string> {
  try {
    const timestamp = new Date().getTime();
    const filename = outputFilename || `tile_project_${project.name}_${timestamp}.json`;
    const destPath = Platform.OS === 'ios'
      ? `${RNFS.DocumentDirectoryPath}/${filename}`
      : `${RNFS.ExternalDirectoryPath}/${filename}`;
    const content = JSON.stringify(project, null, 2);
    await RNFS.writeFile(destPath, content, 'utf8');
    return destPath;
  } catch (error) {
    console.error('Failed to export project as JSON:', error);
    throw error;
  }
}

/**
 * Export a project as CSV
 * @param project The project data
 * @param outputFilename Optional output filename
 * @returns Promise resolving to the path of the exported CSV file
 */
export async function exportToCSV(
  project: ProjectData,
  outputFilename?: string
): Promise<string> {
  try {
    const timestamp = new Date().getTime();
    const filename = outputFilename || `tile_project_${project.name}_${timestamp}.csv`;
    const destPath = Platform.OS === 'ios'
      ? `${RNFS.DocumentDirectoryPath}/${filename}`
      : `${RNFS.ExternalDirectoryPath}/${filename}`;
    // Flatten project data for CSV
    const rows = [
      ['Field', 'Value'],
      ['Project Name', project.name],
      ['Created At', new Date(project.createdAt).toISOString()],
      ['Updated At', new Date(project.updatedAt).toISOString()],
      ['Room Type', project.roomType || ''],
      ['Dimensions', project.dimensions ? JSON.stringify(project.dimensions) : ''],
      ['Unit', project.unit || ''],
      ['Images', project.images ? project.images.join('; ') : ''],
      ['Tile Config', project.tileConfig ? JSON.stringify(project.tileConfig) : ''],
      ['Layout Results', project.layoutResults ? JSON.stringify(project.layoutResults) : ''],
      ['Measurements', project.measurements ? JSON.stringify(project.measurements) : ''],
    ];
    const content = rows.map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')).join('\n');
    await RNFS.writeFile(destPath, content, 'utf8');
    return destPath;
  } catch (error) {
    console.error('Failed to export project as CSV:', error);
    throw error;
  }
} 