#!/bin/bash

# Run the Carrelage AI Assistant on Android

echo "Starting Carrelage AI Assistant on Android..."

# Check if adb is available
if ! command -v adb &> /dev/null; then
    echo "Error: Android Debug Bridge (adb) not found."
    echo "Please make sure Android SDK platform tools are installed and in your PATH."
    echo "If you're using WSL, you may need to configure it to use the Windows Android SDK."
    echo ""
    echo "For WSL users:"
    echo "1. Install Android Studio on Windows"
    echo "2. Add the following to your .bashrc or .zshrc:"
    echo "   export ANDROID_HOME=/mnt/c/Users/YourUsername/AppData/Local/Android/Sdk"
    echo "   export PATH=\$PATH:\$ANDROID_HOME/platform-tools"
    echo ""
    echo "Continuing with Metro bundler only..."
    npm start
    exit 1
fi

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