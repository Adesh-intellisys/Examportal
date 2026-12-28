const { getDefaultConfig } = require('expo/metro-config');
const fs = require('node:fs');
const path = require('node:path');

const config = getDefaultConfig(__dirname);
const workspaceRoot = path.resolve(__dirname, '../..');
const localRuntimeModules = 'C:/ExamportalMobileDeps/node_modules';
const runtimeModules = process.env.EXPO_MOBILE_NODE_MODULES ||
  (fs.existsSync(localRuntimeModules) ? localRuntimeModules : path.join(workspaceRoot, 'node_modules'));

// Keep Metro's dependency crawl out of the OneDrive-hoisted workspace tree.
// Expo Go resolves app packages from this local runtime install instead.
config.watchFolders = [__dirname, runtimeModules];
config.resolver.nodeModulesPaths = [runtimeModules];

// OneDrive Files On-Demand exposes some package documentation files as cloud
// reparse points. Metro mistakes those .md files for symlinks on Windows and
// crashes while reading their targets. Markdown is not part of the JS bundle.
config.resolver.blockList = [
  ...(Array.isArray(config.resolver.blockList)
    ? config.resolver.blockList
    : config.resolver.blockList ? [config.resolver.blockList] : []),
  /[\\/]node_modules[\\/].*\.md$/,
];

module.exports = config;
