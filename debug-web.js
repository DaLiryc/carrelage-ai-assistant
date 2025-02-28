/**
 * Debug script for identifying render issues in web app
 * Run this with: node debug-web.js
 */

const puppeteer = require('puppeteer');

(async () => {
  console.log('Starting debugging session...');
  
  // Launch browser with dev tools open
  const browser = await puppeteer.launch({ 
    headless: false,
    devtools: true,
    args: ['--disable-web-security', '--disable-features=IsolateOrigins,site-per-process']
  });
  
  const page = await browser.newPage();
  
  // Set up console logging
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    
    if (type === 'error') {
      console.error(`[PAGE ERROR] ${text}`);
    } else if (type === 'warning') {
      console.warn(`[PAGE WARNING] ${text}`);
    } else if (text.includes('[DEBUG]') || text.includes('ERROR') || text.includes('error:')) {
      console.log(`[PAGE LOG] ${text}`);
    }
  });
  
  // Capture unhandled exceptions and promise rejections
  page.on('pageerror', error => {
    console.error(`[PAGE EXCEPTION] ${error.message}`);
  });
  
  page.on('error', error => {
    console.error(`[BROWSER ERROR] ${error.message}`);
  });
  
  page.on('requestfailed', request => {
    console.error(`[NETWORK ERROR] ${request.url()} failed: ${request.failure().errorText}`);
  });
  
  // Set up performance monitoring
  await page.coverage.startJSCoverage();
  
  // Navigate to the app
  console.log('Loading application...');
  
  try {
    await page.goto('http://localhost:9000', { 
      waitUntil: 'networkidle0',
      timeout: 60000
    });
    
    // Wait a bit to ensure React has a chance to render
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Check if root element has children
    const hasContent = await page.evaluate(() => {
      const root = document.getElementById('root');
      return root && root.children.length > 0;
    });
    
    if (hasContent) {
      console.log('✅ App rendered content successfully');
    } else {
      console.error('❌ App failed to render content');
    }
    
    // Collect JS coverage
    const jsCoverage = await page.coverage.stopJSCoverage();
    
    // Calculate unused bytes
    let usedBytes = 0;
    let totalBytes = 0;
    
    for (const entry of jsCoverage) {
      totalBytes += entry.text.length;
      
      // Calculate used bytes
      for (const range of entry.ranges) {
        usedBytes += range.end - range.start;
      }
    }
    
    console.log(`JS coverage: ${Math.round(usedBytes / totalBytes * 100)}% (${usedBytes}/${totalBytes} bytes used)`);
    
    // Keep the browser open for manual inspection
    console.log('\nBrowser will remain open for debugging.');
    console.log('Press Ctrl+C when you\'re done to close the browser.\n');
    
  } catch (error) {
    console.error('Error during page navigation:', error);
    await browser.close();
  }
})(); 