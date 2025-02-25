import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import { ProjectData } from '../storage/StorageUtils';
import { LayoutResult } from '../calculations/LayoutOptimizer';
import { MaterialEstimate } from '../calculations/MaterialCalculator';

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
  // This is a placeholder implementation
  // In a real implementation, we would use a library like react-native-html-to-pdf
  // or react-native-pdf-lib to generate the PDF
  
  // For now, we'll just create a text file with the project details
  const timestamp = new Date().getTime();
  const filename = options.outputFilename || `tile_layout_${project.name}_${timestamp}.txt`;
  
  // Determine the destination path
  const destPath = Platform.OS === 'ios' 
    ? `${RNFS.DocumentDirectoryPath}/${filename}`
    : `${RNFS.ExternalDirectoryPath}/${filename}`;
  
  // Generate the content
  let content = '';
  
  if (options.includeProjectDetails) {
    content += `Project: ${project.name}\n`;
    content += `Created: ${new Date(project.createdAt).toLocaleDateString()}\n`;
    content += `Updated: ${new Date(project.updatedAt).toLocaleDateString()}\n\n`;
    
    content += 'Room Details:\n';
    content += `Type: ${project.roomType}\n`;
    
    if ('width' in project.dimensions && 'length' in project.dimensions) {
      content += `Dimensions: ${project.dimensions.width} x ${project.dimensions.length} ${project.unit}\n`;
    } else if ('area' in project.dimensions) {
      content += `Area: ${project.dimensions.area} square ${project.unit}\n`;
      content += `Perimeter: ${project.dimensions.perimeter} ${project.unit}\n`;
    }
    
    content += '\n';
  }
  
  if (options.includeLayout && layoutResult) {
    content += 'Layout Details:\n';
    content += `Total Tiles: ${layoutResult.totalTiles}\n`;
    content += `Whole Tiles: ${layoutResult.wholeTiles}\n`;
    content += `Cut Tiles: ${layoutResult.cutTiles}\n`;
    content += `Wastage: ${layoutResult.wastagePercentage.toFixed(2)}%\n\n`;
  }
  
  if (options.includeCuttingGuide && layoutResult) {
    content += 'Cutting Guide:\n';
    
    // List all cut tiles
    const cutTiles = layoutResult.tiles.filter(tile => tile.isCut);
    cutTiles.forEach((tile, index) => {
      content += `Tile ${index + 1} (ID: ${tile.id}):\n`;
      content += `  Cut Percentage: ${tile.cutPercentage?.toFixed(2)}%\n`;
      content += `  Dimensions: ${tile.width.toFixed(2)} x ${tile.height.toFixed(2)}\n`;
      content += '\n';
    });
  }
  
  if (options.includeMaterialList && materialEstimate) {
    content += 'Material List:\n';
    content += `Tiles: ${materialEstimate.tiles.totalCount} (${materialEstimate.tiles.boxesNeeded} boxes)\n`;
    content += `Grout: ${materialEstimate.grout.weightKg.toFixed(2)} kg (${materialEstimate.grout.bagsNeeded} bags)\n`;
    content += `Adhesive: ${materialEstimate.adhesive.weightKg.toFixed(2)} kg (${materialEstimate.adhesive.bagsNeeded} bags)\n`;
    content += `Spacers: ${materialEstimate.spacers.count} (${materialEstimate.spacers.packsNeeded} packs)\n`;
    content += `Total Cost: $${materialEstimate.totalCost.toFixed(2)}\n\n`;
  }
  
  // Write the content to the file
  await RNFS.writeFile(destPath, content, 'utf8');
  
  return destPath;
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