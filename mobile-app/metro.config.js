const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const sharedRoot = path.resolve(projectRoot, '..', 'shared');

const config = getDefaultConfig(projectRoot);

// Watch only shared/ (never admin-panel/node_modules or .next)
config.watchFolders = [sharedRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
];

// Required for Firebase JS SDK v11 + Expo SDK 52 compatibility
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
