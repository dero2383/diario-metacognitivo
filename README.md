# Diario Metacognitivo

Aplicación de escritorio para registrar lo aprendido en cada clase, pensada para apoyar la elaboración del Portafolio universitario (UTP).

## Características

- Registro de entradas del diario: fecha de la clase, materia, tema, qué aprendí, dificultades, estrategia de refuerzo y nivel de comprensión (1–5).
- Historial de entradas con filtro por materia.
- Editar y eliminar registros existentes.
- Exportar el historial completo a PDF.
- Se ejecuta como aplicación de escritorio (Electron) o en el navegador.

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

## Generar instalador / versión portátil

```bash
npm run dist
```

Esto genera en `dist/`:
- `Diario Metacognitivo Setup <versión>.exe` (instalador)
- `Diario Metacognitivo Portable <versión>.exe` (portátil)

## Estructura del proyecto

```
main.js      - Proceso principal de Electron (ventana y almacenamiento)
preload.js   - Puente seguro entre la interfaz y el almacenamiento
index.html   - Interfaz de la aplicación
styles.css   - Estilos de la interfaz
app.js       - Lógica de la interfaz (formulario, historial, PDF)
```

## Almacenamiento de datos

Los registros se guardan como JSON en la carpeta de datos del usuario (`%APPDATA%\diario-metacognitivo\entradas.json` en Windows). Al actualizar la aplicación los datos existentes no se pierden.

## Licencia

MIT