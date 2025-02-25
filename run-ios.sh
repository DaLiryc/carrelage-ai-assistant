#!/bin/bash

# Run the Carrelage AI Assistant on iOS

echo "Starting Carrelage AI Assistant on iOS..."

# Start the Metro bundler in the background
npm start &
METRO_PID=$!

# Wait for Metro to start
sleep 5

# Run the iOS app
npm run ios

# If the user presses Ctrl+C, kill the Metro bundler
trap "kill $METRO_PID" EXIT

# Wait for the iOS app to exit
wait 