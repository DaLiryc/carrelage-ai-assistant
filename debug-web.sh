#!/bin/bash

# Debug Web App Script
# This script helps diagnose rendering issues in the web application

# Check if puppeteer is installed
if ! npm list puppeteer > /dev/null 2>&1; then
  echo "Installing puppeteer for debugging..."
  npm install --no-save puppeteer
fi

# Make sure the dev server is running
if ! curl -s http://localhost:9000 > /dev/null; then
  echo "Starting development server..."
  npm run web &
  # Wait for server to start
  sleep 5
  SERVER_PID=$!
  echo "Server started with PID: $SERVER_PID"
else
  echo "Development server already running"
  SERVER_PID=""
fi

# Run the debugging script
echo "Starting debugging session..."
node debug-web.js

# Cleanup
if [ ! -z "$SERVER_PID" ]; then
  echo "Stopping development server (PID: $SERVER_PID)"
  kill $SERVER_PID
fi

echo "Debugging session completed" 