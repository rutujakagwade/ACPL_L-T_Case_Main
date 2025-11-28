# FieldX Desktop Admin

Desktop application for FieldX admin users built with Electron. This app wraps the React web admin interface in a native Windows application.

## Features

- ✅ Native Windows application
- ✅ Standalone executable (no browser required)
- ✅ Full admin functionality from web app
- ✅ Application menu with keyboard shortcuts
- ✅ Auto-updates support (optional)
- ✅ Secure context isolation
- ✅ Professional installer with NSIS

## Prerequisites

- Node.js 18+ installed
- Windows 10 or later (for building Windows installer)
- Web admin build available in `../web-admin/dist/`

## Installation

### 1. Install Dependencies

```bash
cd packages/desktop-admin
npm install
```

### 2. Build Web Admin

Before building the desktop app, you need to build the web admin:

```bash
cd ../web-admin
npm run build
```

This creates the `dist/` folder with the production build.

### 3. Copy Web Admin Build

Copy the web admin build to the desktop app:

```bash
# From packages/desktop-admin directory
cp -r ../web-admin/dist ./dist
```

Or on Windows:
```cmd
xcopy ..\web-admin\dist dist\ /E /I /Y
```

## Development

### Run in Development Mode

```bash
npm start
```

This will:
1. Launch Electron
2. Load the web admin from `dist/` folder
3. Open DevTools automatically

### Enable DevTools

DevTools are automatically enabled when `NODE_ENV=development`.

To enable in production:
- Press `Ctrl+Shift+I` or `F12`
- Or use menu: View → Toggle Developer Tools

## Building

### Build for Windows

```bash
npm run build
```

This will:
1. Build the web admin (if not already built)
2. Package the Electron app
3. Create Windows installer in `release/` folder

### Build Output

The installer will be created at:
```
packages/desktop-admin/release/FieldX Admin Setup 1.0.0.exe
```

### Build Options

**Build for specific platform:**
```bash
# Windows only
npm run build:electron

# Pack without installer (for testing)
npm run pack
```

## Application Structure

```
packages/desktop-admin/
├── electron.js          # Main process (creates window, handles app lifecycle)
├── preload.js           # Preload script (secure context bridge)
├── package.json         # Dependencies and build configuration
├── dist/                # Web admin build (copied from ../web-admin/dist)
├── assets/              # Application icons and resources
│   ├── icon.ico        # Windows icon
│   └── icon.png        # App icon
└── release/            # Build output (installers)
```

## Configuration

### Application Settings

Edit `package.json` → `build` section:

```json
{
  "build": {
    "appId": "com.fieldx.desktop",
    "productName": "FieldX Admin",
    "win": {
      "target": "nsis",
      "icon": "assets/icon.ico"
    }
  }
}
```

### Window Settings

Edit `electron.js` → `createWindow()`:

```javascript
const mainWindow = new BrowserWindow({
  width: 1280,      // Window width
  height: 800,      // Window height
  minWidth: 1024,   // Minimum width
  minHeight: 768    // Minimum height
});
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+R` | Refresh page |
| `F5` | Reload |
| `Ctrl+Shift+R` | Force reload |
| `F12` | Toggle DevTools |
| `Ctrl+Plus` | Zoom in |
| `Ctrl+Minus` | Zoom out |
| `Ctrl+0` | Reset zoom |
| `F11` | Toggle fullscreen |
| `Alt+F4` | Exit application |

## Deployment

### Install on User Machine

1. Copy `FieldX Admin Setup 1.0.0.exe` to user's machine
2. Run the installer
3. Follow installation wizard
4. Launch from Start Menu or Desktop shortcut

### Uninstall

- Windows Settings → Apps → FieldX Admin → Uninstall
- Or use Control Panel → Programs and Features

## Troubleshooting

### App won't start

**Issue:** Application fails to launch  
**Solution:** 
- Check if `dist/` folder exists and contains web admin build
- Verify Node.js 18+ is installed
- Check Windows Event Viewer for errors

### Blank white screen

**Issue:** App opens but shows blank screen  
**Solution:**
- Rebuild web admin: `cd ../web-admin && npm run build`
- Copy dist folder again
- Check DevTools console for errors

### Build fails

**Issue:** `npm run build` fails  
**Solution:**
- Ensure web admin is built first
- Check `dist/` folder exists
- Verify `electron-builder` is installed
- Check disk space (need ~500MB for build)

## Security

- ✅ Context isolation enabled
- ✅ Node integration disabled
- ✅ Secure preload script
- ✅ No remote module access
- ✅ Content Security Policy enforced

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: https://github.com/fieldx/issues
- Email: support@fieldx.com

