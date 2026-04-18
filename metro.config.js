const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

/**
 * El backend en ./server usa paquetes solo de Node (dotenv → `path`, etc.).
 * Metro no debe resolver esa carpeta; si no, intenta empaquetar dotenv y falla en RN.
 */
const config = getDefaultConfig(__dirname);

const serverRoot = path.resolve(__dirname, 'server').replace(/\\/g, '/');
const serverPattern = new RegExp(
  `^${serverRoot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/.*`
);

config.resolver.blockList = [
  ...(config.resolver.blockList ?? []),
  serverPattern,
];

module.exports = config;
