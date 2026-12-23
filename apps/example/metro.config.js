const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const root = path.resolve(__dirname, '../../packages/ui');
const config = getDefaultConfig(__dirname);
const escape = (p) => p.replace(/[/\\.]/g, '\\$&');

config.watchFolders = [root];
config.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules'), path.join(root, 'node_modules')];
config.resolver.extraNodeModules = { '@expo-pico6/ui': root };
// The library's own copies would load React and Expo twice.
config.resolver.blockList = [
  new RegExp(`^${escape(path.join(root, 'node_modules'))}\\/(react|react-native|expo|@expo\\/ui)\\/.*$`),
];
module.exports = config;
