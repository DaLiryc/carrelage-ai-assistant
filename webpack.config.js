const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const Dotenv = require('dotenv-webpack');

module.exports = (env = {}) => {
  // Determine if we're in debug mode
  const isDebug = env.debug === 'true';
  const entryFile = isDebug ? './index.debug.js' : './index.web.js';
  
  console.log(`Building in ${isDebug ? 'DEBUG' : 'NORMAL'} mode using entry: ${entryFile}`);
  
  return {
    entry: ['./src/utils/web/font-loader.js', entryFile],
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'bundle.web.js',
      publicPath: '/',
    },
    devtool: 'eval-source-map',
    module: {
      rules: [
        {
          test: /\.(js|jsx|ts|tsx)$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: ['@babel/preset-env', '@babel/preset-react'],
              plugins: ['react-native-web'],
            },
          },
        },
        {
          test: /\.js$/,
          enforce: 'pre',
          use: ['source-map-loader'],
          include: /node_modules\/@react-navigation/,
          // Add this to handle source-map-loader errors
          resolve: {
            fullySpecified: false
          }
        },
        {
          test: /\.(png|jpe?g|gif|svg)$/i,
          use: [
            {
              loader: 'file-loader',
              options: {
                name: '[name].[ext]',
                outputPath: 'images/',
              },
            },
          ],
        },
        {
          test: /\.(woff|woff2|eot|ttf|otf)$/i,
          use: [
            {
              loader: 'file-loader',
              options: {
                name: '[name].[ext]',
                outputPath: 'fonts/',
              },
            },
          ],
        },
      ],
    },
    resolve: {
      extensions: ['.web.js', '.js', '.web.tsx', '.tsx', '.web.ts', '.ts', '.json'],
      alias: {
        'react-native$': 'react-native-web',
        'react-native-fs': path.resolve(__dirname, 'src/utils/web/fs-polyfill.js'),
        'react-native-camera': path.resolve(__dirname, 'src/utils/web/camera-polyfill.js'),
        '@react-native-async-storage/async-storage': path.resolve(__dirname, 'src/utils/web/async-storage-polyfill.js'),
        '@expo/vector-icons': 'react-native-vector-icons',
        'react-native-vector-icons/lib/create-icon-set': path.resolve(__dirname, 'src/utils/web/vector-icons-polyfill.js'),
        'react-native-vector-icons/MaterialCommunityIcons': path.resolve(__dirname, 'src/utils/web/vector-icons-polyfill.js'),
        'react-native-vector-icons/MaterialIcons': path.resolve(__dirname, 'src/utils/web/vector-icons-polyfill.js'),
        'react-native-vector-icons/Ionicons': path.resolve(__dirname, 'src/utils/web/vector-icons-polyfill.js'),
        'react-native-vector-icons/FontAwesome': path.resolve(__dirname, 'src/utils/web/vector-icons-polyfill.js'),
        'react-native-vector-icons/FontAwesome5': path.resolve(__dirname, 'src/utils/web/vector-icons-polyfill.js'),
        'react-native-vector-icons/Feather': path.resolve(__dirname, 'src/utils/web/vector-icons-polyfill.js'),
      },
    },
    plugins: [
      new Dotenv({
        systemvars: true, // Load all system environment variables as well
        safe: false, // Don't require a .env.example file
        silent: true, // Don't show any warnings
      }),
      new webpack.DefinePlugin({
        __DEV__: process.env.NODE_ENV !== 'production',
        Platform: JSON.stringify({ OS: 'web' }),
        DEBUG_MODE: JSON.stringify(isDebug),
      }),
      new HtmlWebpackPlugin({
        template: path.join(__dirname, 'public', 'index.html'),
        filename: 'index.html',
        inject: false,
      }),
      new webpack.SourceMapDevToolPlugin({
        exclude: [/node_modules/],
      }),
    ],
    devServer: {
      static: {
        directory: path.join(__dirname, 'public'),
      },
      compress: true,
      port: 9000,
      historyApiFallback: true,
      hot: true,
      client: {
        overlay: {
          warnings: false,
          errors: true
        }
      },
    },
  };
};
