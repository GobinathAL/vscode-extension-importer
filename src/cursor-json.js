const path = require('path');
const { ensureDir, readJsonSafe, writeJsonAtomic } = require('./fs-utils');
const { getCursorExtensionsBase } = require('./env');

async function upsertCursorExtensionsJson(block) {
  const cursorBase = getCursorExtensionsBase();
  await ensureDir(cursorBase);
  const cursorJsonPath = path.join(cursorBase, 'extensions.json');

  const list = await readJsonSafe(cursorJsonPath, []);
  const array = Array.isArray(list) ? list : [];

  const id = block?.identifier?.id;
  const idx = array.findIndex(e => e?.identifier?.id === id);
  if (idx >= 0) array[idx] = block;
  else array.push(block);

  await writeJsonAtomic(cursorJsonPath, array);
}

module.exports = { upsertCursorExtensionsJson }; 