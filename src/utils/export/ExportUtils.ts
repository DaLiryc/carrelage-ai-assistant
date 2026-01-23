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
import type { CuttingGuideData, CutTileInfo, CuttingDimensionInfo } from '../../screens/preview/CuttingGuideScreen';

/**
 * Material estimate data structure for sharing
 */
export interface ShareableMaterialEstimate {
  tiles: {
    totalCount: number;
    fullCount: number;
    cutCount: number;
    totalCost: number;
  };
  grout: {
    weightKg: number;
    bagsNeeded: number;
    totalCost: number;
  };
  adhesive: {
    weightKg: number;
    bagsNeeded: number;
    totalCost: number;
  };
  spacers: {
    count: number;
    packsNeeded: number;
  };
  totalCost: number;
  wastePercentage: number;
}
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
 * Share exported file
 * @param filePath Path to file to share
 * @returns Promise resolving when share dialog is displayed
 */
export async function shareExportedFile(filePath: string): Promise<void> {
  try {
    const fileExists = await RNFS.exists(filePath);
    if (!fileExists) {
      throw new Error(`File not found: ${filePath}`);
    }

    const fileData = await RNFS.readFile(filePath, 'base64');
    const filename = filePath.split('/').pop() || 'tile_layout.pdf';

    const shareOptions: {
      title: string;
      message: string;
      url?: string;
      mimeType?: string;
    } = {
      title: 'Tile Cutting Guide',
      message: 'Here is my tile cutting project estimate and layout.',
      mimeType: 'application/pdf',
    };

    if (Platform.OS === 'web') {
      const byteCharacters = atob(fileData);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      shareOptions.url = URL.createObjectURL(blob);
    } else {
      await Sharing.shareAsync({
        url: `file://${filePath}`,
        mimeType: 'application/pdf',
        dialogTitle: 'Share Tile Layout',
        UTI: 'com.adobe.pdf',
      });
      return;
    }

    if (navigator.share && shareOptions.url) {
      await navigator.share({
        title: shareOptions.title,
        text: shareOptions.message,
        files: [new File([fileData], filename, { type: 'application/pdf' })],
      });
    } else if (shareOptions.url) {
      const link = document.createElement('a');
      link.href = shareOptions.url;
      link.download = filename;
      link.click();
    }
  } catch (error) {
    console.error('Error sharing file:', error);
    throw error;
  }
}

    // Read file to get base64 data
    const fileData = await RNFS.readFile(filePath, 'base64');

    // Get filename from path
    const filename = filePath.split('/').pop() || 'tile_layout.pdf';

    // Prepare share options
    const shareOptions: {
      title: string;
      message: string;
      url?: string;
      mimeType?: string;
    } = {
      title: 'Tile Cutting Guide',
      message: 'Here is my tile cutting project estimate and layout.',
      mimeType: 'application/pdf',
    };

    // Determine if we're sharing a local file or need to use base64
    if (Platform.OS === 'web') {
      // On web, create a blob URL
      const byteCharacters = atob(fileData);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      shareOptions.url = URL.createObjectURL(blob);
    } else {
      // On native platforms, share the file directly
      await Sharing.shareAsync({
        url: `file://${filePath}`,
        mimeType: 'application/pdf',
        dialogTitle: 'Share Tile Layout',
        UTI: 'com.adobe.pdf',
      });
      return;
    }

    // For web platform, use Web Share API if available
    if (navigator.share && shareOptions.url) {
      await navigator.share({
        title: shareOptions.title,
        text: shareOptions.message,
        files: [new File([fileData], filename, { type: 'application/pdf' })],
      });
    } else if (shareOptions.url) {
      // Fallback: open in new tab or download
      const link = document.createElement('a');
      link.href = shareOptions.url;
      link.download = filename;
      link.click();
    }
  } catch (error) {
    console.error('Error sharing file:', error);
    throw error;
  }
}

/**
 * Share material estimates as text summary
 * @param materialEstimate Material estimate data
 * @param projectName Name of the project
 * @returns Promise resolving when share dialog is displayed
 */
export async function shareMaterialEstimate(
  materialEstimate: ShareableMaterialEstimate,
  projectName: string
): Promise<void> {
  try {
    const summary = `
Tile Cutting Project: ${projectName}

Material Estimates:
- Total Tiles Needed: ${materialEstimate.tiles.totalCount}
- Full Tiles: ${materialEstimate.tiles.fullCount}
- Cut Tiles: ${materialEstimate.tiles.cutCount}
- Waste Factor: ${materialEstimate.wastePercentage}%

Additional Materials:
- Grout: ${materialEstimate.grout.weightKg.toFixed(2)} kg (${materialEstimate.grout.bagsNeeded} bags)
- Adhesive: ${materialEstimate.adhesive.weightKg.toFixed(2)} kg (${materialEstimate.adhesive.bagsNeeded} bags)
- Spacers: ${materialEstimate.spacers.count} (${materialEstimate.spacers.packsNeeded} packs)

Cost Breakdown:
- Tiles: $${materialEstimate.tiles.totalCost.toFixed(2)}
- Grout: $${materialEstimate.grout.totalCost.toFixed(2)}
- Adhesive: $${materialEstimate.adhesive.totalCost.toFixed(2)}
- Total Cost: $${materialEstimate.totalCost.toFixed(2)}

Generated by Tile Cutting Assistant
    `.trim();

    const shareOptions = {
      title: `Material Estimate - ${projectName}`,
      message: summary,
    };

    if (Platform.OS !== 'web') {
      await Sharing.shareAsync({
        message: summary,
        title: shareOptions.title,
        dialogTitle: 'Share Material Estimate',
      });
    } else if (navigator.share) {
      await navigator.share({
        title: shareOptions.title,
        text: summary,
      });
    } else {
      await navigator.clipboard.writeText(summary);
      alert('Summary copied to clipboard!');
    }
  } catch (error) {
    console.error('Error sharing material estimate:', error);
    throw error;
  }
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
 * @returns Promise resolving to path of exported CSV file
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

/**
 * Export cutting guide data to CSV
 * @param projectName Name of the project
 * @param cuttingGuide Cutting guide data to export
 * @returns Promise resolving to path of exported CSV file
 */
export async function exportCuttingGuideToCSV(
  projectName: string,
  cuttingGuide: CuttingGuideData
): Promise<string> {
  try {
    const timestamp = new Date().getTime();
    const filename = `cutting_guide_${projectName}_${timestamp}.csv`;
    const destPath = Platform.OS === 'ios'
      ? `${RNFS.DocumentDirectoryPath}/${filename}`
      : `${RNFS.ExternalDirectoryPath}/${filename}`;
    
    const rows: string[][] = [
      ['Cutting Guide Summary'],
      ['Project Name', projectName],
      ['Room Size', `${cuttingGuide.roomWidthCm.toFixed(1)}cm x ${cuttingGuide.roomLengthCm.toFixed(1)}cm`],
      ['Tile Size', `${cuttingGuide.tileWidthCm.toFixed(1)}cm x ${cuttingGuide.tileHeightCm.toFixed(1)}cm`],
      ['Grout Width', `${cuttingGuide.groutWidthCm.toFixed(1)}cm`],
      ['Total Tiles', cuttingGuide.totalTilesNeeded.toString()],
      ['Full Tiles', cuttingGuide.fullTilesNeeded.toString()],
      ['Waste Factor', `${cuttingGuide.wasteFactorPercentage}%`],
      ['Tiles with Waste', cuttingGuide.tilesWithWaste.toString()],
      [],
      
      ['Width Cuts'],
      ['Room Width (cm)', cuttingGuide.cutsByWidth.roomDimCm.toFixed(1)],
      ['Tile Width (cm)', cuttingGuide.cutsByWidth.tileDimCm.toFixed(1)],
      ['Grout Width (cm)', cuttingGuide.cutsByWidth.groutWidthCm.toFixed(1)],
      ['Full Tiles', cuttingGuide.cutsByWidth.numFullTiles.toString()],
      ['Cut Tiles', cuttingGuide.cutsByWidth.numCutTiles.toString()],
      ['Total Tiles', cuttingGuide.cutsByWidth.actualNumTiles.toString()],
      [],
      
      ['Length Cuts'],
      ['Room Length (cm)', cuttingGuide.cutsByLength.roomDimCm.toFixed(1)],
      ['Tile Height (cm)', cuttingGuide.cutsByLength.tileDimCm.toFixed(1)],
      ['Grout Width (cm)', cuttingGuide.cutsByLength.groutWidthCm.toFixed(1)],
      ['Full Tiles', cuttingGuide.cutsByLength.numFullTiles.toString()],
      ['Cut Tiles', cuttingGuide.cutsByLength.numCutTiles.toString()],
      ['Total Tiles', cuttingGuide.cutsByLength.actualNumTiles.toString()],
      [],
      
      ['Cut Pieces'],
      ['Cut Width (cm)', 'Cut Height (cm)', 'Orientation', 'Cut Type', 'Quantity'],
    ];
    
    cuttingGuide.cutPieces.forEach((piece) => {
      rows.push([
        piece.cutWidth.toFixed(1),
        piece.cutHeight.toFixed(1),
        piece.orientation,
        piece.cutType,
        piece.quantity.toString(),
      ]);
    });
    
    const content = rows.map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')).join('\n');
    await RNFS.writeFile(destPath, content, 'utf8');
    return destPath;
  } catch (error) {
    console.error('Failed to export cutting guide as CSV:', error);
    throw error;
  }
}
} 