const vscode = require('vscode');

const { importFromLocal } = require('./src/local-flow');
const { importFromMarketplace } = require('./src/marketplace-flow');

async function activate(context) {
  const cmd = vscode.commands.registerCommand('vscodeextensionimporter.import', async () => {
    try {
      const sourcePick = await vscode.window.showQuickPick(
        [{ label: 'Local' }, { label: 'VSCode Marketplace' }],
        { placeHolder: 'Import from…' }
      );
      if (!sourcePick) return;

      if (sourcePick.label === 'Local') {
        await importFromLocal();
      } else {
        await importFromMarketplace();
      }
    } catch (err) {
      console.error(err);
      vscode.window.showErrorMessage(`Import failed: ${err?.message || String(err)}`);
    }
  });

  context.subscriptions.push(cmd);
}

function deactivate() {}

module.exports = { activate, deactivate };

