const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts = [
  ...config.resolver.sourceExts,
  'cjs',
  'mjs',
];

config.resolver.unstable_enablePackageExports = false;

config.resolver.extraNodeModules = new Proxy(
  {},
  {
    get: (_, name) => path.join(__dirname, 'node_modules', name),
  }
);

module.exports = config;