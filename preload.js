const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('diaryAPI', {
    cargar: () => ipcRenderer.invoke('cargar-entradas'),
    guardar: (entradas) => ipcRenderer.invoke('guardar-entradas', entradas)
});
