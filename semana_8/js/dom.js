// dom.js · Utilidad para crear elementos del DOM
// Uso: crearElemento("button", { clase: "filtro activo", texto: "GET", datos: { metodo: "GET" } })
export function crearElemento(etiqueta, { clase, texto, datos } = {}) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    if (datos) Object.assign(el.dataset, datos);
    return el;
}