#!/bin/bash

# Clean script for Carrelage AI Assistant

echo "Cleaning Carrelage AI Assistant project..."

# Function to display usage information
show_usage() {
    echo "Usage: ./clean.sh [OPTIONS]"
    echo "Clean Carrelage AI Assistant project"
    echo ""
    echo "Options:"
    echo "  -d, --deep     Perform a deep clean (removes node_modules)"
    echo "  -h, --help     Show this help message"
    echo ""
}

# Default values
DEEP_CLEAN=false

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case "$1" in
        -d|--deep)
            DEEP_CLEAN=true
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

# Clean function
clean_project() {
    # Remove build artifacts
    echo "Removing build artifacts..."
    
    # Clean Android build
    if [ -d "android" ]; then
        echo "Cleaning Android build..."
        cd android && ./gradlew clean
        cd ..
    fi
    
    # Clean iOS build
    if [ -d "ios" ]; then
        echo "Cleaning iOS build..."
        rm -rf ios/build
        
        # Clean Pods cache if deep clean
        if [ "$DEEP_CLEAN" = true ] && [ -d "ios/Pods" ]; then
            echo "Removing iOS Pods..."
            rm -rf ios/Pods
            rm -f ios/Podfile.lock
        fi
    fi
    
    # Clean web build
    if [ -d "dist" ]; then
        echo "Cleaning web build..."
        rm -rf dist
    fi
    
    # Clear React Native caches
    echo "Clearing React Native caches..."
    rm -rf $TMPDIR/react-*
    rm -rf $TMPDIR/metro-*
    
    # Clear Babel cache
    rm -rf .babel-cache
    
    # Clear Jest cache
    rm -rf .jest
    
    # Remove node_modules if deep clean
    if [ "$DEEP_CLEAN" = true ]; then
        echo "Performing deep clean (removing node_modules)..."
        rm -rf node_modules
        rm -f package-lock.json
        rm -f yarn.lock
        
        echo "Re-installing dependencies..."
        npm install
    fi
    
    echo "Clean process completed!"
}

# Execute clean
clean_project 