#!/bin/bash

# Run the Carrelage AI Assistant on Android

echo "Starting Carrelage AI Assistant on Android..."

# Start the Metro bundler in the background
npm start &
METRO_PID=$!

# Wait for Metro to start
sleep 5

# Run the Android app
npm run android

# If the user presses Ctrl+C, kill the Metro bundler
trap "kill $METRO_PID" EXIT

# Wait for the Android app to exit
wait 