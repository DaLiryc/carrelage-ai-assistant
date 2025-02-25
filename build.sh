#!/bin/bash

# Build script for Carrelage AI Assistant

# Function to display usage information
show_usage() {
    echo "Usage: ./build.sh [OPTIONS]"
    echo "Build Carrelage AI Assistant for different platforms"
    echo ""
    echo "Options:"
    echo "  -p, --platform PLATFORM   Build for specific platform (android, ios, web)"
    echo "  -r, --release             Build release version"
    echo "  -h, --help                Show this help message"
    echo ""
    echo "Examples:"
    echo "  ./build.sh --platform android        # Build debug version for Android"
    echo "  ./build.sh --platform android -r     # Build release version for Android"
    echo "  ./build.sh --platform ios            # Build debug version for iOS"
    echo "  ./build.sh --platform web            # Build web version"
    echo ""
}

# Default values
PLATFORM=""
RELEASE=false

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case "$1" in
        -p|--platform)
            PLATFORM="$2"
            shift 2
            ;;
        -r|--release)
            RELEASE=true
            shift
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Validate platform
if [[ -z "$PLATFORM" ]]; then
    echo "Error: Platform is required"
    show_usage
    exit 1
fi

if [[ "$PLATFORM" != "android" && "$PLATFORM" != "ios" && "$PLATFORM" != "web" ]]; then
    echo "Error: Invalid platform. Must be one of: android, ios, web"
    show_usage
    exit 1
fi

# Build function
build_app() {
    echo "Building Carrelage AI Assistant for $PLATFORM..."
    
    # Install dependencies if node_modules doesn't exist
    if [ ! -d "node_modules" ]; then
        echo "Installing dependencies..."
        npm install
    fi
    
    # Platform-specific build commands
    case "$PLATFORM" in
        android)
            if [ "$RELEASE" = true ]; then
                echo "Building release version for Android..."
                cd android && ./gradlew assembleRelease
                echo "Release APK generated at: android/app/build/outputs/apk/release/app-release.apk"
            else
                echo "Building debug version for Android..."
                cd android && ./gradlew assembleDebug
                echo "Debug APK generated at: android/app/build/outputs/apk/debug/app-debug.apk"
            fi
            ;;
        ios)
            if [ "$(uname)" != "Darwin" ]; then
                echo "Error: iOS builds can only be performed on macOS"
                exit 1
            fi
            
            if [ "$RELEASE" = true ]; then
                echo "Building release version for iOS..."
                cd ios && xcodebuild -workspace CarrelageAIAssistant.xcworkspace -scheme CarrelageAIAssistant -configuration Release -sdk iphoneos -archivePath CarrelageAIAssistant.xcarchive archive
                echo "Archive created at: ios/CarrelageAIAssistant.xcarchive"
            else
                echo "Building debug version for iOS..."
                cd ios && xcodebuild -workspace CarrelageAIAssistant.xcworkspace -scheme CarrelageAIAssistant -configuration Debug -sdk iphonesimulator
                echo "Debug build completed"
            fi
            ;;
        web)
            echo "Building web version..."
            npm run build-web
            echo "Web build completed at: dist/"
            ;;
    esac
    
    echo "Build process completed!"
}

# Execute build
build_app 