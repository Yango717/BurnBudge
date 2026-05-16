const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('store', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  getRecords: () => ipcRenderer.invoke('get-records'),
  addRecord: (record) => ipcRenderer.invoke('add-record', record),
  deleteRecord: (id) => ipcRenderer.invoke('delete-record', id),
  updateRecord: (record) => ipcRenderer.invoke('update-record', record),
  saveRecords: (records) => ipcRenderer.invoke('save-records', records)
});
