const fs = require('fs/promises');
const fssync = require('fs');
const path = require('path');

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function readJsonSafe(filePath, fallback) {
  try {
    const content = await fs.readFile(filePath, 'utf8');
    if (!content.trim()) return fallback;
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

async function writeJsonAtomic(filePath, data) {
  const tmpPath = `${filePath}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2));
  await fs.rename(tmpPath, filePath);
}

async function pathExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function copyDirRecursive(src, dest) {
  // Node 16+ has fs.cp; fallback to manual copy for older environments
  if (typeof fs.cp === 'function') {
    await fs.cp(src, dest, { recursive: true });
    return;
  }
  await ensureDir(dest);
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDirRecursive(s, d);
    } else if (entry.isSymbolicLink()) {
      // Recreate link target best-effort; fall back to copying file contents
      try {
        const target = await fs.readlink(s);
        await fs.symlink(target, d);
      } catch {
        const stat = await fs.stat(s);
        if (stat.isFile()) await fs.copyFile(s, d);
      }
    } else {
      await fs.copyFile(s, d);
    }
  }
}

module.exports = {
  ensureDir,
  readJsonSafe,
  writeJsonAtomic,
  pathExists,
  copyDirRecursive
}; 