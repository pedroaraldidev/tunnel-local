import 'dotenv/config';
import { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, shell } from 'electron';
import * as path from 'path';
import { fileURLToPath } from 'url';

import { CloudflareApiAdapter } from './src/auth/infrastructure/CloudflareApi.adapter';
import { CloudflaredCliAdapter } from './src/tunnel/infrastructure/Cloudflared.adapter';
import { StartTunnelUseCase } from './src/tunnel/application/StartTunnel.usecase';
import { StopTunnelUseCase } from './src/tunnel/application/StopTunnel.usecase';
import { LoginUseCase } from './src/auth/application/Login.usecase';
import { LogoutUseCase } from './src/auth/application/Logout.usecase';
import { AuthIpcController } from './src/auth/presentation/AuthIpcController';
import { TunnelIpcController } from './src/tunnel/presentation/TunnelIpcController';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;

const createWindow = () => {
  const isDev = !app.isPackaged;

  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    show: false,
    backgroundColor: '#0d0f14',
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0d0f14',
      symbolColor: '#f8fafc',
      height: 32
    },
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      devTools: isDev
    },
    icon: path.join(__dirname, '../dist/icon.png')
  });

  mainWindow.setMenu(null);

  if (isDev) {
    mainWindow.loadURL('http://localhost:4000/');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });
};

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Quando tentarem abrir uma segunda instância, foca na janela da primeira
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
  const apiAdapter = new CloudflareApiAdapter();
  const cliAdapter = new CloudflaredCliAdapter();

  const startTunnelUseCase = new StartTunnelUseCase(cliAdapter);
  const stopTunnelUseCase = new StopTunnelUseCase(cliAdapter, apiAdapter);
  const loginUseCase = new LoginUseCase(apiAdapter, cliAdapter);
  const logoutUseCase = new LogoutUseCase(apiAdapter);

  const authController = new AuthIpcController(loginUseCase, logoutUseCase, apiAdapter);
  authController.registerHandlers();

  const tunnelController = new TunnelIpcController(startTunnelUseCase, stopTunnelUseCase);
  tunnelController.registerHandlers();

  ipcMain.handle('open-external', async (event, url: string) => {
    await shell.openExternal(url);
  });

  ipcMain.handle('get-autostart', () => {
    const settings = app.getLoginItemSettings();
    return settings.openAtLogin;
  });

  ipcMain.handle('set-autostart', (event, enable: boolean) => {
    app.setLoginItemSettings({
      openAtLogin: enable,
      path: app.getPath('exe')
    });
  });

  createWindow();

  // Configure System Tray
  const iconPath = path.join(__dirname, '../dist/icon.png');
  tray = new Tray(nativeImage.createFromPath(iconPath));
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show CloudTunnel', click: () => mainWindow?.show() },
    { type: 'separator' },
    { label: 'Quit CloudTunnel', click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setToolTip('CloudTunnel is running in background');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => mainWindow?.show());

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      mainWindow?.show();
    }
  });
});
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
