const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const STORAGE_KEY = 'diarioMetacognitivo_entradas';
const STORAGE_KEY_MATERIAS = 'diarioMetacognitivo_materias';

function getDataFile() {
    return path.join(app.getPath('userData'), 'entradas.json');
}

function getMateriasFile() {
    return path.join(app.getPath('userData'), 'materias.json');
}

function cargarEntradas() {
    try {
        const data = fs.readFileSync(getDataFile(), 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

function guardarEntradas(entradas) {
    const dir = path.dirname(getDataFile());
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(getDataFile(), JSON.stringify(entradas, null, 2), 'utf-8');
}

function cargarMaterias() {
    try {
        const data = fs.readFileSync(getMateriasFile(), 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

function guardarMaterias(materias) {
    const dir = path.dirname(getMateriasFile());
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(getMateriasFile(), JSON.stringify(materias, null, 2), 'utf-8');
}

function createWindow() {
    const win = new BrowserWindow({
        width: 1100,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        title: 'Diario Metacognitivo',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    win.setMenuBarVisibility(false);
    win.loadFile('index.html');
}

ipcMain.handle('cargar-entradas', () => cargarEntradas());
ipcMain.handle('guardar-entradas', (_event, entradas) => {
    guardarEntradas(entradas);
});

ipcMain.handle('cargar-materias', () => cargarMaterias());
ipcMain.handle('guardar-materias', (_event, materias) => {
    guardarMaterias(materias);
});

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
