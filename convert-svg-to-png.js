const svg2png = require('svg-to-png');
const path = require('path');
const fs = require('fs');

const assetsDir = path.join(__dirname, 'assets');
const svgFiles = fs.readdirSync(assetsDir).filter(file => file.endsWith('.svg'));

async function convertSvgToPng() {
  try {
    console.log('Converting SVG files to PNG...');
    
    for (const svgFile of svgFiles) {
      const svgPath = path.join(assetsDir, svgFile);
      const pngFile = svgFile.replace('.svg', '.png');
      const pngPath = path.join(assetsDir, pngFile);
      
      console.log(`Converting ${svgFile} to ${pngFile}...`);
      
      await svg2png.convert(svgPath, assetsDir, {
        defaultWidth: svgFile === 'splash.svg' ? 1242 : 1024,
        defaultHeight: svgFile === 'splash.svg' ? 2436 : 1024,
        outputFilename: pngFile
      });
      
      console.log(`Successfully converted ${svgFile} to ${pngFile}`);
    }
    
    console.log('All SVG files converted to PNG successfully!');
  } catch (error) {
    console.error('Error converting SVG to PNG:', error);
  }
}

convertSvgToPng();
