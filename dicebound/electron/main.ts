import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import { registerSaveHandlers } from './saves';

const DEFAULT_WIDTH = 1280;
const DEFAULT_HEIGHT = 720;
const BACKGROUND = '#000000';

const devServerUrl = process.env['VITE_DEV_SERVER_URL'];

function createWindow(): void {
  const window = new BrowserWindow({
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    useContentSize: true,
    backgroundColor: BACKGROUND,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: !app.isPackaged,
    },
  });

  window.once('ready-to-show', () => window.show());
  if (app.isPackaged) window.removeMenu();

  if (devServerUrl && !app.isPackaged) {
    void window.loadURL(devServerUrl);
  } else {
    void window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

function registerWindowHandlers(): void {
  ipcMain.handle('window:mode', (event, mode: string) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window) return;
    // Borderless = a frameless-looking fullscreen that keeps alt-tab instant.
    window.setFullScreen(mode === 'fullscreen');
    window.setSimpleFullScreen(mode === 'borderless');
    if (mode === 'windowed') window.setContentSize(DEFAULT_WIDTH, DEFAULT_HEIGHT);
  });
  ipcMain.handle('app:quit', () => app.quit());
}

void app.whenReady().then(() => {
  registerSaveHandlers();
  registerWindowHandlers();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => app.quit());
