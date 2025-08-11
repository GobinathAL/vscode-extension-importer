const os = require('os');
const path = require('path');

function getHomeDir() {
  return os.homedir();
}

function getCursorExtensionsBase() {
  return path.join(getHomeDir(), '.cursor', 'extensions');
}

function getVSCodeExtensionsJsonPath() {
  // Matches %USERPROFILE%/.vscode/extensions/extensions.json on Windows and ~/.vscode/extensions/extensions.json on *nix
  return path.join(getHomeDir(), '.vscode', 'extensions', 'extensions.json');
}

module.exports = {
  getHomeDir,
  getCursorExtensionsBase,
  getVSCodeExtensionsJsonPath
}; 