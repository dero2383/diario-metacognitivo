const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('diaryAPI', {
    cargar: () => ipcRenderer.invoke('cargar-entradas'),
    guardar: (entradas) => ipcRenderer.invoke('guardar-entradas', entradas),
    cargarMaterias: () => ipcRenderer.invoke('cargar-materias'),
    guardarMaterias: (materias) => ipcRenderer.invoke('guardar-materias', materias)
});
