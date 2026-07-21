const { app, BrowserWindow, Menu } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

const isDev = !app.isPackaged;

let mainWindow = null;
let backendProcess = null;

function createWindow() {
  Menu.setApplicationMenu(null);

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
    title: 'Project Films',
  });
  mainWindow.setMenu(null);

  if (isDev) {
    mainWindow.loadURL('http://localhost:4200');
    mainWindow.webContents.openDevTools();
  } else {
    const backendPath = getBackendPath();
    const backendExe = path.join(backendPath, 'ProjectFilms.Backend.exe');

    backendProcess = spawn(backendExe, [], {
      cwd: backendPath,
      detached: false,
    });

    backendProcess.stdout.on('data', (data) => {
      console.log(`[backend] ${data}`);
    });

    backendProcess.stderr.on('data', (data) => {
      console.error(`[backend] ${data}`);
    });

    waitForServer('http://localhost:3001', 30000)
      .then(() => {
        mainWindow.loadURL('http://localhost:3001');
      })
      .catch(() => {
        mainWindow.loadFile(
          path.join(__dirname, '..', 'dist', 'project-films', 'browser', 'index.html'),
        );
      });
  }
}

function getBackendPath() {
  const resources = process.resourcesPath || path.join(process.execPath, '..', 'resources');
  return path.join(resources, 'backend');
}

function waitForServer(url, timeout) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      http
        .get(url, (res) => {
          resolve();
        })
        .on('error', () => {
          if (Date.now() - start > timeout) {
            reject();
          } else {
            setTimeout(check, 500);
          }
        });
    };
    check();
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
  app.quit();
});

app.on('before-quit', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
});
