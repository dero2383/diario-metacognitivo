# Diario Metacognitivo

![Electron](https://img.shields.io/badge/Electron-31-47848F?logo=electron&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![Licencia](https://img.shields.io/badge/Licencia-MIT-green)

Aplicación de escritorio para registrar lo aprendido en cada clase y apoyar la elaboración del portafolio universitario (UTP).

## Características

- **Registro de entradas:** fecha de la clase, materia, tema, qué aprendí, dificultades, estrategia de refuerzo y nivel de comprensión (1–5).
- **Materias personalizables:** agregar y eliminar materias desde la interfaz, con valores iniciales precargados.
- **Historial filtrable:** consulta de entradas ordenadas por fecha con filtro por materia.
- **Edición y eliminación:** modificar cualquier registro existente o eliminarlo con confirmación.
- **Exportación a PDF:** reporte tabulado del historial completo con `jsPDF` y `jspdf-autotable`.
- **Almacenamiento local persistente:** los datos se guardan en JSON en la carpeta de usuario de la aplicación; al actualizarla, los registros se conservan.
- **Doble modo de ejecución:** aplicación de escritorio con Electron o interfaz web local en el navegador.

## Requisitos

- [Node.js](https://nodejs.org) 18 o superior

## Instalación

```bash
npm install
```

## Uso en desarrollo

```bash
npm start
```

Abre la ventana de Electron con la interfaz del diario.

### Modo navegador

Después de ejecutar `npm install`, también es posible abrir `index.html` directamente en el navegador. En este modo los datos se guardan en `localStorage`; la exportación a PDF carga sus librerías desde `node_modules/jspdf` y `node_modules/jspdf-autotable`, por lo que `npm install` es necesario para esa función.

## Generar instalador / versión portátil

```bash
npm run dist
```

Genera en `dist/`:

- `Diario Metacognitivo Setup <versión>.exe` (instalador NSIS)
- `Diario Metacognitivo Portable <versión>.exe` (portátil)

## Estructura del proyecto

```text
main.js      - Proceso principal de Electron (ventana y persistencia en archivos JSON)
preload.js   - Puente seguro (contextBridge / IPC) entre la interfaz y el almacenamiento
index.html   - Estructura de la interfaz
styles.css   - Estilos y diseño responsivo
app.js       - Lógica de la interfaz: formulario, historial, materias y exportación PDF
```

## Seguridad y diseño

- `contextIsolation: true` y `nodeIntegration: false` en la ventana de Electron.
- Acceso a archivos únicamente a través de canales IPC explícitos expuestos por `preload.js`.
- Escape de HTML en los valores renderizados en el historial para evitar inyección de marcado.

## Almacenamiento de datos

En Electron, los registros se guardan como JSON en `%APPDATA%\diario-metacognitivo\entradas.json` (Windows) y las materias en `materias.json`. Al actualizar la aplicación, los datos existentes no se pierden.

## Licencia

[MIT](LICENSE)

---

**Deriz Gutiérrez** · [github.com/dero2383](https://github.com/dero2383) · [dero2383@gmail.com](mailto:dero2383@gmail.com)
