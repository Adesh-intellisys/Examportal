const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

// The repository and mobile app each have their own node_modules directory.
// Keep React and its web renderer on the app's single React instance so hooks
// use the same dispatcher during Expo web rendering.
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  react: path.join(projectRoot, 'node_modules/react'),
  'react-dom': path.join(projectRoot, 'node_modules/react-dom'),
};

module.exports = config;
