#!/bin/bash

# Run the Carrelage AI Assistant on the web

echo "Starting Carrelage AI Assistant on the web..."
echo "This will open a browser window at http://localhost:9000"

# Build the web version
npm run web

# If the webpack dev server fails, try to build the production version
if [ $? -ne 0 ]; then
  echo "Development server failed. Trying to build production version..."
  npm run build-web
  
  # Serve the production build using a simple HTTP server
  echo "Serving production build on http://localhost:8080"
  npx serve -s dist
fi 