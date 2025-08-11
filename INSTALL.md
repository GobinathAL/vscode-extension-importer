# Installation Guide

This guide covers all the ways to install the VSCode Extension Importer.

## Prerequisites

- **VS Code or Cursor**: Version 1.70.0 or higher
- **Node.js**: Version 16 or higher (for development only)
- **npm**: Version 7 or higher (for development only)

## Installation Methods

### 1. From OpenVSX Registry (Recommended)

The OpenVSX Registry is an open-source alternative to the VS Code Marketplace that's compatible with VS Code, Cursor, and other editors.

#### Via VS Code/Cursor UI:
1. Open VS Code or Cursor
2. Go to Extensions (Ctrl+Shift+X)
3. Click the "..." menu and select "Show Built-in Extensions"
4. Search for "VSCode Extension Importer"
5. Click Install

#### Via Command Line:
```bash
code --install-extension gobinathal.vscode-extension-importer
```

### 2. From VSIX File

#### Download and Install:
1. Download the latest `.vsix` file from the [releases page](https://github.com/gobinathal/vscode-extension-importer/releases)
2. Install using one of these methods:

**Method A: Command Line**
```bash
code --install-extension vscode-extension-importer-0.1.0.vsix
```

**Method B: VS Code UI**
1. Open VS Code/Cursor
2. Go to Extensions (Ctrl+Shift+X)
3. Click the "..." menu and select "Install from VSIX..."
4. Select the downloaded `.vsix` file

### 3. From Source (Development)

#### Clone and Build:
```bash
# Clone the repository
git clone https://github.com/gobinathal/vscode-extension-importer.git
cd vscode-extension-importer

# Install dependencies
npm install

# Package the extension
npm run package

# Install the generated VSIX
code --install-extension vscode-extension-importer-0.1.0.vsix
```

## Verification

After installation, you should see:
1. The extension listed in your Extensions panel
2. A new command available: "VSCode Extension Importer: Import VSCode Extension"
3. The extension should be active (no error messages)

## Troubleshooting

### Common Issues

#### Extension Not Found
- Make sure you're searching in the correct registry
- Try refreshing the Extensions panel
- Check if you have the correct publisher name: `gobinathal`

#### Installation Fails
- Ensure you have the correct VS Code/Cursor version
- Check that the `.vsix` file is not corrupted
- Try installing from the command line for more detailed error messages

#### Extension Not Working
- Check the Output panel for error messages
- Ensure the extension is activated
- Try reloading the window (Ctrl+Shift+P → "Developer: Reload Window")

### Getting Help

If you encounter issues:
1. Check the [GitHub Issues](https://github.com/gobinathal/vscode-extension-importer/issues)
2. Create a new issue with detailed information
3. Include your VS Code/Cursor version and OS information

## Uninstalling

### Via UI:
1. Go to Extensions (Ctrl+Shift+X)
2. Find "VSCode Extension Importer"
3. Click the gear icon and select "Uninstall"

### Via Command Line:
```bash
code --uninstall-extension gobinathal.vscode-extension-importer
```

## Updating

The extension will automatically check for updates. To manually update:
1. Go to Extensions (Ctrl+Shift+X)
2. Look for the update notification
3. Click "Update" when available

Or use the command line:
```bash
code --update-extension gobinathal.vscode-extension-importer
``` 