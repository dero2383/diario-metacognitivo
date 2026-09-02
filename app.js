const STORAGE_KEY = 'diarioMetacognitivo_entradas';
const STORAGE_KEY_MATERIAS = 'diarioMetacognitivo_materias';

let entradaEditandoId = null;

const MATERIAS_POR_DEFECTO = [
    'Desarrollo de Software II',
    'Fundamentos de Matemática II',
    'Base de Datos I',
    'Estructura de Datos I',
    'Inglés II',
    'Trabajo en Equipo y Liderazgo'
];

// ---------- Almacenamiento ----------

const enElectron = typeof window !== 'undefined' && !!window.diaryAPI;

function cargarEntradas() {
    if (enElectron) {
        return window.diaryAPI.cargar();
    }
    try {
        return Promise.resolve(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []);
    } catch {
        return Promise.resolve([]);
    }
}

function guardarEntradas(entradas) {
    if (enElectron) {
        return window.diaryAPI.guardar(entradas);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entradas));
    return Promise.resolve();
}

// ---------- Materias ----------

async function cargarMaterias() {
    if (enElectron) {
        const lista = await window.diaryAPI.cargarMaterias();
        return Array.isArray(lista) && lista.length ? lista : MATERIAS_POR_DEFECTO.slice();
    }
    try {
        const lista = JSON.parse(localStorage.getItem(STORAGE_KEY_MATERIAS));
        if (Array.isArray(lista) && lista.length) return lista;
    } catch {
        // ignorar
    }
    return MATERIAS_POR_DEFECTO.slice();
}

function guardarMaterias(materias) {
    if (enElectron) {
        return window.diaryAPI.guardarMaterias(materias);
    }
    localStorage.setItem(STORAGE_KEY_MATERIAS, JSON.stringify(materias));
    return Promise.resolve();
}

// ---------- Formulario ----------

document.getElementById('diaryForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const entradas = await cargarEntradas();

    if (entradaEditandoId !== null) {
        const idx = entradas.findIndex(x => x.id === entradaEditandoId);
        if (idx !== -1) {
            entradas[idx] = {
                ...entradas[idx],
                fecha: document.getElementById('fecha').value,
                materia: document.getElementById('materia').value,
                tema: document.getElementById('tema').value.trim(),
                aprendi: document.getElementById('aprendi').value.trim(),
                dificultad: document.getElementById('dificultad').value.trim(),
                estrategia: document.getElementById('estrategia').value.trim(),
                nivel: parseInt(document.getElementById('nivel').value, 10),
                actualizado: new Date().toLocaleString('es-PA')
            };
            await guardarEntradas(entradas);
            salirDeEdicion();
            mostrarMensaje('Entrada actualizada con éxito');
            await renderizarHistorial();
            return;
        }
        salirDeEdicion();
    }

    const entrada = {
        id: Date.now() + '-' + Math.random().toString(36).slice(2, 7),
        registrado: new Date().toLocaleString('es-PA'),
        fecha: document.getElementById('fecha').value,
        materia: document.getElementById('materia').value,
        tema: document.getElementById('tema').value.trim(),
        aprendi: document.getElementById('aprendi').value.trim(),
        dificultad: document.getElementById('dificultad').value.trim(),
        estrategia: document.getElementById('estrategia').value.trim(),
        nivel: parseInt(document.getElementById('nivel').value, 10)
    };

    entradas.push(entrada);
    await guardarEntradas(entradas);

    mostrarMensaje('Entrada registrada con éxito');
    this.reset();
    ponerFechaHoy();
    await renderizarHistorial();
});

function mostrarMensaje(texto) {
    const messageDiv = document.getElementById('message');
    messageDiv.innerText = texto;
    setTimeout(() => { messageDiv.innerText = ''; }, 3000);
}

function ponerFechaHoy() {
    const hoy = new Date();
    const iso = hoy.getFullYear() + '-' +
        String(hoy.getMonth() + 1).padStart(2, '0') + '-' +
        String(hoy.getDate()).padStart(2, '0');
    document.getElementById('fecha').value = iso;
}

// ---------- Historial ----------

async function renderizarHistorial() {
    const filtro = document.getElementById('filtroMateria').value;
    const lista = document.getElementById('entriesList');
    const emptyState = document.getElementById('emptyState');

    const entradas = (await cargarEntradas())
        .filter(e => !filtro || e.materia === filtro)
        .sort((a, b) => b.id.localeCompare(a.id));

    lista.innerHTML = '';
    emptyState.style.display = entradas.length ? 'none' : 'block';

    entradas.forEach(e => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML =
            '<div class="card-head">' +
                '<span class="materia-tag">' + escaparHTML(e.materia) + '</span>' +
                '<span class="nivel" title="Nivel de comprensión">' + estrellas(e.nivel) + '</span>' +
            '</div>' +
            '<p class="card-fecha">' + escaparHTML(e.fecha) + '</p>' +
            '<h3>' + escaparHTML(e.tema) + '</h3>' +
            '<p><strong>Aprendí:</strong> ' + escaparHTML(e.aprendi) + '</p>' +
            '<p><strong>Dificultades:</strong> ' + escaparHTML(e.dificultad) + '</p>' +
            '<p><strong>Estrategia:</strong> ' + escaparHTML(e.estrategia) + '</p>' +
            '<div class="card-actions">' +
                '<button type="button" class="edit-btn" data-id="' + e.id + '">Editar</button>' +
                '<button type="button" class="delete-btn" data-id="' + e.id + '">Eliminar</button>' +
            '</div>';
        lista.appendChild(card);
    });
}

function estrellas(n) {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
}

function escaparHTML(texto) {
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

document.getElementById('filtroMateria').addEventListener('change', renderizarHistorial);

document.getElementById('entriesList').addEventListener('click', async function(e) {
    if (e.target.classList.contains('edit-btn')) {
        const id = e.target.dataset.id;
        const entradas = await cargarEntradas();
        const entrada = entradas.find(x => x.id === id);
        if (entrada) iniciarEdicion(entrada);
        return;
    }

    if (!e.target.classList.contains('delete-btn')) return;
    if (!confirm('¿Eliminar esta entrada del diario?')) return;

    const id = e.target.dataset.id;
    const entradas = await cargarEntradas();
    await guardarEntradas(entradas.filter(x => x.id !== id));
    await renderizarHistorial();
});

function iniciarEdicion(entrada) {
    entradaEditandoId = entrada.id;

    document.getElementById('fecha').value = entrada.fecha;
    document.getElementById('materia').value = entrada.materia;
    document.getElementById('tema').value = entrada.tema;
    document.getElementById('aprendi').value = entrada.aprendi;
    document.getElementById('dificultad').value = entrada.dificultad;
    document.getElementById('estrategia').value = entrada.estrategia;
    document.getElementById('nivel').value = entrada.nivel;

    document.getElementById('editIndicator').style.display = 'block';
    document.getElementById('editTema').textContent = '“' + entrada.tema + '”';
    document.getElementById('cancelEditBtn').style.display = 'block';
    document.getElementById('submitBtn').textContent = 'Guardar Cambios';

    document.getElementById('diaryForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function salirDeEdicion() {
    entradaEditandoId = null;
    document.getElementById('editIndicator').style.display = 'none';
    document.getElementById('cancelEditBtn').style.display = 'none';
    document.getElementById('submitBtn').textContent = 'Guardar Entrada';
}

document.getElementById('cancelEditBtn').addEventListener('click', function() {
    document.getElementById('diaryForm').reset();
    ponerFechaHoy();
    salirDeEdicion();
    renderizarHistorial();
});

// ---------- Exportar PDF ----------

document.getElementById('exportBtn').addEventListener('click', async function() {
    const entradas = await cargarEntradas();
    if (!entradas.length) {
        alert('No hay entradas para exportar.');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text('Diario Metacognitivo - Reporte de Entradas', 14, 15);
    doc.setFontSize(10);
    doc.text('Total de entradas: ' + entradas.length, 14, 21);

    const cabecera = ['Fecha de la Clase', 'Materia', 'Tema', 'Qué aprendí', 'Qué se me dificultó', 'Estrategia / Plan de Acción', 'Nivel de Comprensión', 'Registrado'];
    const filas = entradas.map(e =>
        [e.fecha, e.materia, e.tema, e.aprendi, e.dificultad, e.estrategia, e.nivel, e.registrado]
    );

    doc.autoTable({
        head: [cabecera],
        body: filas,
        startY: 26,
        margin: { top: 14, right: 14, bottom: 14, left: 14 },
        styles: { fontSize: 8, cellPadding: 2, valign: 'top', overflow: 'linebreak' },
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [236, 240, 241] },
        columnStyles: {
            0: { cellWidth: 25 },
            1: { cellWidth: 30 },
            2: { cellWidth: 30 },
            3: { cellWidth: 45 },
            4: { cellWidth: 40 },
            5: { cellWidth: 45 },
            6: { cellWidth: 15 },
            7: { cellWidth: 25 }
        }
    });

    doc.save('diario_metacognitivo.pdf');
});

// ---------- Materias: UI ----------

async function renderizarMaterias() {
    const lista = await cargarMaterias();

    const selectForm = document.getElementById('materia');
    const materiaActual = selectForm.value;
    selectForm.innerHTML = '';
    lista.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        selectForm.appendChild(opt);
    });
    if (lista.includes(materiaActual)) selectForm.value = materiaActual;

    const filtro = document.getElementById('filtroMateria');
    const filtroActual = filtro.value;
    filtro.innerHTML = '';
    const optTodas = document.createElement('option');
    optTodas.value = '';
    optTodas.textContent = 'Todas las materias';
    filtro.appendChild(optTodas);
    lista.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        filtro.appendChild(opt);
    });
    if (filtroActual) filtro.value = filtroActual;

    const listaMaterias = document.getElementById('materiasList');
    listaMaterias.innerHTML = '';
    lista.forEach(m => {
        const item = document.createElement('div');
        item.className = 'materia-item';

        const span = document.createElement('span');
        span.textContent = m;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'remove-materia-btn';
        btn.textContent = 'Eliminar';
        btn.dataset.nombre = m;

        item.appendChild(span);
        item.appendChild(btn);
        listaMaterias.appendChild(item);
    });
}

async function agregarMateria() {
    const input = document.getElementById('nuevaMateria');
    const nombre = input.value.trim();
    if (!nombre) {
        input.focus();
        return;
    }

    const lista = await cargarMaterias();
    const yaExiste = lista.some(m => m.toLowerCase() === nombre.toLowerCase());
    if (yaExiste) {
        mostrarMensaje('Esa materia ya existe');
        input.value = '';
        return;
    }

    lista.push(nombre);
    await guardarMaterias(lista);
    input.value = '';
    await renderizarMaterias();
    if (entradaEditandoId === null) document.getElementById('materia').value = nombre;
    mostrarMensaje('Materia agregada: ' + nombre);
}

async function eliminarMateria(nombre) {
    if (!confirm('¿Eliminar la materia "' + nombre + '"?\n\nLas entradas existentes conservarán el texto de la materia, pero ya no aparecerá en las listas.')) return;

    const lista = await cargarMaterias();
    await guardarMaterias(lista.filter(m => m !== nombre));
    await renderizarMaterias();
    await renderizarHistorial();
    mostrarMensaje('Materia eliminada: ' + nombre);
}

function togglePanelMaterias() {
    const panel = document.getElementById('materiasPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}

document.getElementById('manageMateriasBtn').addEventListener('click', togglePanelMaterias);

document.getElementById('addMateriaBtn').addEventListener('click', agregarMateria);

document.getElementById('nuevaMateria').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        agregarMateria();
    }
});

document.getElementById('materiasList').addEventListener('click', function(e) {
    if (e.target.classList.contains('remove-materia-btn')) {
        eliminarMateria(e.target.dataset.nombre);
    }
});

// ---------- Inicio ----------

ponerFechaHoy();
renderizarHistorial();
renderizarMaterias();
