#!/bin/bash

# Test different app versions to identify rendering issues

# Kill any running server
kill_server() {
  echo "Stopping web server..."
  lsof -i :9000 | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null
  sleep 2
}

# Function to update index.web.js to use a specific app
update_app() {
  local app_name=$1
  echo "Updating to use $app_name..."
  # Use double quotes to ensure variable expansion
  sed -i "s/import App from '\.\/[A-Za-z]*'/import App from '.\/$app_name'/" index.web.js
}

# Function to start the server and test rendering
test_app() {
  local app_name=$1
  update_app "$app_name"
  
  echo "Starting server for $app_name..."
  npm run web &
  sleep 5
  
  echo "Testing $app_name rendering..."
  node debug-web.js
  
  kill_server
}

# Make sure we're starting fresh
kill_server

# Test each version
echo "=== Testing MinimalApp ==="
test_app "MinimalApp"

echo "=== Testing MinimalAppWithPaper ==="
test_app "MinimalAppWithPaper"

echo "=== Testing MinimalAppWithSafeRender ==="
test_app "MinimalAppWithSafeRender"

echo "=== Testing original App ==="
test_app "App"

echo "All tests completed!" 