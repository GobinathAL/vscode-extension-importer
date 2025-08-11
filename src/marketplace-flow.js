const vscode = require('vscode');
const path = require('path');
const os = require('os');
const fs = require('fs/promises');
const fssync = require('fs');
const AdmZip = require('adm-zip');
const { randomUUID } = require('crypto');
const { copyDirRecursive } = require('./fs-utils');
const { upsertCursorExtensionsJson } = require('./cursor-json');
const { queryMarketplaceById, downloadToFile } = require('./marketplace');
const { prepareCursorDest } = require('./local-flow');

async function importFromMarketplace() {
  const id = await vscode.window.showInputBox({
    placeHolder: 'publisher.extension (e.g., ms-python.python)',
    prompt: 'Enter the VS Code extension identifier from the Marketplace'
  });
  if (!id) return;

  const extInfo = await queryMarketplaceById(id.trim());
  if (!extInfo) {
    vscode.window.showErrorMessage(`Extension not found on Marketplace: ${id}`);
    return;
  }

  const versions = Array.isArray(extInfo.versions) ? extInfo.versions : [];
  if (versions.length === 0) {
    vscode.window.showErrorMessage('No versions returned by Marketplace.');
    return;
  }

  const versionPicks = versions.map(v => ({
    label: v.version,
    description: `target: ${v.targetPlatform || 'any'}`,
    data: v
  }));

  const chosen = await vscode.window.showQuickPick(versionPicks, { placeHolder: 'Pick a version to download' });
  if (!chosen) return;

  const ver = chosen.data;
  const vsixAsset = (ver.files || []).find(f => f.assetType === 'Microsoft.VisualStudio.Services.VSIXPackage');
  if (!vsixAsset || !vsixAsset.source) {
    vscode.window.showErrorMessage('No VSIX asset found for selected version.');
    return;
  }

  const tmpVsixPath = path.join(os.tmpdir(), `dl-${randomUUID()}.vsix`);
  await downloadToFile(vsixAsset.source, tmpVsixPath);

  const tmpExtract = path.join(os.tmpdir(), `ex-${randomUUID()}`);
  await fs.mkdir(tmpExtract, { recursive: true });
  const zip = new AdmZip(tmpVsixPath);
  zip.extractAllTo(tmpExtract, true);

  const extractedRoot = path.join(tmpExtract, 'extension');
  if (!fssync.existsSync(extractedRoot)) {
    vscode.window.showErrorMessage('Unexpected VSIX layout: missing /extension folder.');
    return;
  }

  const folderName = `${extInfo.publisher.publisherName}.${extInfo.extensionName}-${ver.version}`;
  const destDir = await prepareCursorDest(folderName, true);
  if (!destDir) return;

  await copyDirRecursive(extractedRoot, destDir);

  const block = {
    identifier: { id: `${extInfo.publisher.publisherName}.${extInfo.extensionName}` },
    version: ver.version,
    location: { $mid: 1, path: destDir, scheme: 'file' },
    relativeLocation: path.basename(destDir),
    metadata: {
      source: 'marketplace',
      installedTimestamp: Date.now(),
      publisherDisplayName: extInfo.publisher.displayName || extInfo.publisher.publisherName,
      targetPlatform: ver.targetPlatform || 'undefined'
    }
  };

  await upsertCursorExtensionsJson(block);

  try { await fs.rm(tmpVsixPath, { force: true }); } catch {}
  try { await fs.rm(tmpExtract, { recursive: true, force: true }); } catch {}

  vscode.window.showInformationMessage(`Imported ${block.identifier.id} ${ver.version} from Marketplace.`);
}

module.exports = { importFromMarketplace }; 