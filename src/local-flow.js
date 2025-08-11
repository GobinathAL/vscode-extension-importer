const vscode = require('vscode');
const path = require('path');
const os = require('os');
const fs = require('fs/promises');
const fssync = require('fs');
const { copyDirRecursive, ensureDir } = require('./fs-utils');
const { getVSCodeExtensionsJsonPath, getCursorExtensionsBase } = require('./env');
const { upsertCursorExtensionsJson } = require('./cursor-json');

async function importFromLocal() {
  const vsExtJsonPath = getVSCodeExtensionsJsonPath();
  if (!fssync.existsSync(vsExtJsonPath)) {
    vscode.window.showErrorMessage(`Not found: ${vsExtJsonPath}`);
    return;
  }

  let sourceList;
  try {
    sourceList = JSON.parse(await fs.readFile(vsExtJsonPath, 'utf8'));
  } catch (e) {
    vscode.window.showErrorMessage(`Failed reading ${vsExtJsonPath}: ${e.message}`);
    return;
  }

  if (!Array.isArray(sourceList) || sourceList.length === 0) {
    vscode.window.showErrorMessage('No extensions found in VS Code extensions.json.');
    return;
  }

  const homeDir = os.homedir();
  const items = sourceList.map(entry => {
    const id = entry?.identifier?.id || 'unknown.id';
    const version = entry?.version || '';
    const loc = entry?.location || {};
    let srcPath = loc.fsPath || loc.path;
    if (!srcPath && entry?.relativeLocation) {
      srcPath = path.join(homeDir, '.vscode', 'extensions', entry.relativeLocation);
    }
    if (!srcPath && id && version) {
      srcPath = path.join(homeDir, '.vscode', 'extensions', `${id}-${version}`);
    }
    return {
      label: `${id} ${version}`,
      description: srcPath || '',
      entry,
      srcPath
    };
  }).filter(i => i.srcPath);

  if (items.length === 0) {
    vscode.window.showErrorMessage('Could not resolve any extension folder paths from extensions.json.');
    return;
  }

  const pick = await vscode.window.showQuickPick(items, {
    placeHolder: 'Select a VS Code extension to import into Cursor',
    matchOnDescription: true
  });
  if (!pick) return;

  const srcDir = pick.srcPath;
  if (!fssync.existsSync(srcDir)) {
    vscode.window.showErrorMessage(`Source folder not found: ${srcDir}`);
    return;
  }

  const destDir = await prepareCursorDest(path.basename(srcDir), true);
  if (!destDir) return; // user cancelled

  await copyDirRecursive(srcDir, destDir);
  await upsertCursorExtensionsJson(blockFromLocalEntry(pick.entry, destDir, path.basename(destDir)));

  vscode.window.showInformationMessage(`Imported ${pick.label} to Cursor.`);
}

function blockFromLocalEntry(entry, destDir, folderName) {
  const block = JSON.parse(JSON.stringify(entry));
  if (!block.location || typeof block.location !== 'object') {
    block.location = { path: destDir, scheme: 'file' };
  } else {
    block.location.path = destDir;
    if ('fsPath' in block.location) block.location.fsPath = destDir;
    if ('external' in block.location) block.location.external = `file://${destDir}`;
  }
  block.relativeLocation = folderName;
  return block;
}

async function prepareCursorDest(folderName, confirmOverwrite) {
  const base = getCursorExtensionsBase();
  await ensureDir(base);
  const destDir = path.join(base, folderName);

  if (confirmOverwrite && fssync.existsSync(destDir)) {
    const choice = await vscode.window.showWarningMessage(
      `${folderName} already exists in ~/.cursor/extensions. Overwrite?`,
      { modal: true },
      'Overwrite',
      'Cancel'
    );
    if (choice !== 'Overwrite') return null;
    await fs.rm(destDir, { recursive: true, force: true });
  }
  return destDir;
}

module.exports = {
  importFromLocal,
  prepareCursorDest,
  blockFromLocalEntry
}; 