# Android Testing Guide for Carrelage AI Assistant

This guide explains how to run and test the Carrelage AI Assistant on Android using Android Studio installed on Windows when developing in WSL.

## Prerequisites

- Android Studio installed on Windows
- Android SDK installed (comes with Android Studio)
- At least one Android Virtual Device (AVD) created in Android Studio
- WSL/Ubuntu for development

## Setup

### 1. Configure Environment Variables in WSL

Add the following to your `~/.bashrc` or `~/.zshrc` file to make Android tools accessible from WSL:

```bash
# Android SDK paths from Windows to WSL
export ANDROID_HOME="/mnt/c/Users/$(cmd.exe /c 'echo %USERNAME%' 2>/dev/null | tr -d '\r')/AppData/Local/Android/Sdk"
export PATH="$PATH:$ANDROID_HOME/platform-tools"
export PATH="$PATH:$ANDROID_HOME/tools"
export PATH="$PATH:$ANDROID_HOME/tools/bin"
export PATH="$PATH:$ANDROID_HOME/emulator"
```

After adding these lines, reload your shell configuration:

```bash
source ~/.bashrc  # or source ~/.zshrc
```

### 2. Test ADB Connection

Verify that ADB (Android Debug Bridge) is accessible from WSL:

```bash
adb devices
```

If it shows a list of devices (even if empty), your setup is correct.

## Running on Android Emulator

### Method 1: Using Windows Command Line

1. Start an Android emulator from Android Studio
2. Open Windows Command Prompt or PowerShell in your project directory
3. Run the Android app:

```cmd
cd C:\path\to\your\project
npm run android
```

### Method 2: Using WSL with Windows Emulator

1. Start an Android emulator from Android Studio
2. In your WSL terminal:

```bash
# Check if emulator is visible
adb devices

# Run the app
./run-android.sh
```

## Running on Physical Device

1. Enable USB debugging on your Android device
   - Go to Settings > About Phone
   - Tap "Build Number" 7 times to enable Developer Options
   - Go to Settings > Developer Options
   - Enable "USB Debugging"

2. Connect your device via USB to your Windows machine

3. Check if the device is recognized:
```bash
adb devices
```

4. Run the app:
```bash
./run-android.sh
```

## Troubleshooting

### ADB not found in WSL
- Verify your environment variables are set correctly
- Check if the paths to Android SDK are correct for your system
- Try using the full path for ADB commands: `/mnt/c/Users/YourUsername/AppData/Local/Android/Sdk/platform-tools/adb.exe`

### Device not detected
- Make sure USB debugging is enabled on your device
- Try unplugging and reconnecting the device
- Run `adb kill-server` and then `adb start-server`

### App fails to build
- Check Metro bundler logs for JavaScript errors
- Verify that all native dependencies are properly linked

## Using the Error State Component

For handling connection errors and other error states in your app, use the ErrorState component we created:

```tsx
import { ErrorState } from '../components/shared/ErrorState';

// In your component
if (hasError) {
  return (
    <ErrorState
      title="Connection Error"
      message="Unable to connect to the server. Please check your internet connection and try again."
      onAction={handleRetry}
    />
  );
}
```

The component supports the following props:

- `title`: The error title (default: "Connection Error")
- `message`: The error message (default: "Unable to connect to the server...")
- `icon`: The icon to show (default: "wifi-off")
- `actionLabel`: The retry button label (default: "Retry")
- `onAction`: Function to call when retry button is pressed

## Additional Resources

- [React Native Debugging Guide](https://reactnative.dev/docs/debugging)
- [Android Studio Documentation](https://developer.android.com/studio/intro)
- [ADB Documentation](https://developer.android.com/studio/command-line/adb) 