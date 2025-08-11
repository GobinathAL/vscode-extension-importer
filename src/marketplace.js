const https = require('https');
const fs = require('fs/promises');
const fssync = require('fs');

async function httpsRequest(url, options = {}, body = null) {
  const headers = Object.assign({ 'User-Agent': 'vscode-extension-importer' }, options.headers || {});
  return await new Promise((resolve, reject) => {
    const req = https.request(url, { ...options, headers }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return httpsRequest(res.headers.location, { method: 'GET', headers }, null).then(resolve, reject);
      }
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      const chunks = [];
      res.on('data', d => chunks.push(d));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function httpsJson(url, options = {}, body = null) {
  const raw = await httpsRequest(url, options, body);
  return JSON.parse(raw.toString('utf8'));
}

async function queryMarketplaceById(identifier) {
  const body = JSON.stringify({
    filters: [
      {
        criteria: [{ filterType: 7, value: identifier }],
        pageNumber: 1,
        pageSize: 1,
        sortBy: 0,
        sortOrder: 0
      }
    ],
    assetTypes: [
      'Microsoft.VisualStudio.Services.VSIXPackage',
      'Microsoft.VisualStudio.Code.Manifest'
    ],
    flags: 103
  });

  const options = {
    method: 'POST',
    headers: {
      Accept: 'application/json;api-version=3.0-preview.1',
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body)
    }
  };

  const url = 'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery?api-version=3.0-preview.1';
  const res = await httpsJson(url, options, body);
  const exts = res?.results?.[0]?.extensions || [];
  if (!exts.length) return null;
  const ext = exts[0];
  return {
    publisher: {
      publisherName: ext.publisher?.publisherName,
      displayName: ext.publisher?.displayName
    },
    extensionName: ext.extensionName,
    versions: ext.versions
  };
}

async function downloadToFile(url, destPath) {
  const data = await httpsRequest(url, { method: 'GET' });
  await fs.writeFile(destPath, data);
}

module.exports = {
  httpsRequest,
  httpsJson,
  queryMarketplaceById,
  downloadToFile
}; 