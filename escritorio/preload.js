const { contextBridge, ipcRenderer } = require('electron');
if (location.protocol === 'file:') contextBridge.exposeInMainWorld('pc', { reintentar: () => ipcRenderer.invoke('reintentar') });
