const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let dataDir;

// ===== 数据层 =====

const DEFAULT_CONFIG = {
  totalBudget: 5000,
  categories: [
    { id: 'food', name: '饮食', icon: '🍜', budget: 1500 },
    { id: 'entertainment', name: '娱乐', icon: '🎮', budget: 1000 },
    { id: 'transport', name: '交通', icon: '🚌', budget: 500 },
    { id: 'subscription', name: '平台订阅', icon: '📋', budget: 300 },
    { id: 'shopping', name: '实物购买', icon: '📦', budget: 800 },
    { id: 'ai', name: 'AI平台充值', icon: '🤖', budget: 500 }
  ]
};

function ensureDataDir() {
  dataDir = path.join(app.getPath('userData'), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const configPath = path.join(dataDir, 'config.json');
  if (!fs.existsSync(configPath)) {
    fs.writeFileSync(configPath, JSON.stringify(DEFAULT_CONFIG, null, 2), 'utf-8');
  }

  const recordsPath = path.join(dataDir, 'records.json');
  if (!fs.existsSync(recordsPath)) {
    fs.writeFileSync(recordsPath, '[]', 'utf-8');
  }
}

function readJSON(filename) {
  const filePath = path.join(dataDir, filename);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function writeJSON(filename, data) {
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ===== IPC 处理 =====

ipcMain.handle('get-config', () => readJSON('config.json'));

ipcMain.handle('save-config', (_event, config) => {
  writeJSON('config.json', config);
  return true;
});

ipcMain.handle('get-records', () => readJSON('records.json'));

ipcMain.handle('add-record', (_event, record) => {
  const records = readJSON('records.json');
  record.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  record.createdAt = new Date().toISOString();
  records.push(record);
  writeJSON('records.json', records);
  return record;
});

ipcMain.handle('delete-record', (_event, recordId) => {
  let records = readJSON('records.json');
  records = records.filter(r => r.id !== recordId);
  writeJSON('records.json', records);
  return true;
});

ipcMain.handle('save-records', (_event, records) => {
  writeJSON('records.json', records);
  return true;
});

ipcMain.handle('update-record', (_event, updated) => {
  const records = readJSON('records.json');
  const idx = records.findIndex(r => r.id === updated.id);
  if (idx !== -1) {
    records[idx] = { ...records[idx], ...updated };
    writeJSON('records.json', records);
  }
  return true;
});

// ===== 窗口 =====

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 750,
    minWidth: 900,
    minHeight: 600,
    title: '烧钱日记',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('src/index.html');
  mainWindow.setMenuBarVisibility(false);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  ensureDataDir();
  createWindow();
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
