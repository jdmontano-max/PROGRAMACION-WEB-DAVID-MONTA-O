// api.js · Muestra la documentación de la API Tienda Tech y prueba cada endpoint en DummyJSON
import { API_BASE, API_PRUEBA, endpoints } from "./endpoints.js";
import { crearElemento } from "./dom.js";

const lista = document.querySelector("#endpoints");
const filtros = document.querySelector("#filtros");
const filtrosMetodo = document.querySelector("#filtrosMetodo");
const resumen = document.querySelector("#resumen");

const METODOS = ["GET", "POST", "PATCH", "DELETE"];
let recursoActivo = "todos";
let metodoActivo = "todos";

// 1. Cabecera: URL base y resumen recurso × operaciones
document.querySelector("#apiBase").textContent = API_BASE;
document.querySelector("#apiPrueba").textContent = API_PRUEBA;

export function contarPor(items, campo) {
  const conteo = {};
  for (const e of items) conteo[e[campo]] = (conteo[e[campo]] || 0) + 1;
  return conteo;
}

export const contarPorRecurso = (items) => contarPor(items, "recurso");

function botonesFiltro(opciones, activo, clave) {
  return opciones.map(([valor, n]) =>
    crearElemento("button", {
      clase: `filtro${valor === activo ? " activo" : ""}`,
      texto: `${valor} (${n})`,
      datos: { [clave]: valor },
    })
  );
}

function pintarFiltros() {
  const porRecurso = [["todos", endpoints.length], ...Object.entries(contarPorRecurso(endpoints))];
  const porMetodo = contarPor(endpoints, "metodo");
  const opcionesMetodo = [["todos", endpoints.length], ...METODOS.map((m) => [m, porMetodo[m] || 0])];
  filtros.replaceChildren(...botonesFiltro(porRecurso, recursoActivo, "recurso"));
  filtrosMetodo.replaceChildren(...botonesFiltro(opcionesMetodo, metodoActivo, "metodo"));
}

// 2. Una tarjeta por endpoint
function tarjeta(e, indice) {
  const art = crearElemento("article", { clase: "endpoint", datos: { indice: String(indice) } });

  const cabecera = crearElemento("div", { clase: "linea" });
  cabecera.append(
    crearElemento("span", { clase: `metodo ${e.metodo.toLowerCase()}`, texto: e.metodo }),
    crearElemento("code", { clase: "ruta", texto: e.ruta }),
    crearElemento("span", { clase: "operacion", texto: e.operacion })
  );
  art.append(cabecera, crearElemento("p", { clase: "caso", texto: `Caso: ${e.caso}` }));

  if (e.nota) art.append(crearElemento("p", { clase: "ayuda", texto: e.nota }));

  if (e.parametros.length > 0) {
    const ul = crearElemento("ul", { clase: "parametros" });
    for (const p of e.parametros) {
      const li = crearElemento("li");
      li.append(crearElemento("code", { texto: p.nombre }), ` (${p.en}): ${p.descripcion}`);
      ul.append(li);
    }
    art.append(crearElemento("h4", { texto: "Parámetros" }), ul);
  }

  if (e.cuerpo) {
    art.append(crearElemento("h4", { texto: "Cuerpo de ejemplo (JSON)" }), crearElemento("pre", { clase: "json", texto: JSON.stringify(e.cuerpo, null, 2) }));
  }

  const respuestas = crearElemento("ul", { clase: "respuestas" });
  for (const r of e.respuestas) {
    const li = crearElemento("li");
    li.append(crearElemento("span", { clase: `codigo c${String(r.codigo)[0]}xx`, texto: String(r.codigo) }), ` ${r.texto}`);
    respuestas.append(li);
  }
  art.append(crearElemento("h4", { texto: "Respuestas" }), respuestas);

  const prueba = crearElemento("div", { clase: "prueba" });
  prueba.append(
    crearElemento("p", { clase: "equivale", texto: `Equivale en DummyJSON a: ${e.prueba.metodo} ${e.prueba.ruta}` }),
    crearElemento("button", { clase: "probar", texto: "▶ Probar en DummyJSON", datos: { indice: String(indice), tipo: "prueba" } })
  );
  if (e.pruebaError) {
    prueba.append(
      crearElemento("button", { clase: "probar", texto: `▶ Probar error: ${e.pruebaError.ruta}`, datos: { indice: String(indice), tipo: "error" } })
    );
  }
  prueba.append(crearElemento("pre", { clase: "resultado", texto: "" }));
  art.append(prueba);
  return art;
}

function pintarEndpoints() {
  const visibles = endpoints
    .map((e, i) => [e, i])
    .filter(([e]) =>
      (recursoActivo === "todos" || e.recurso === recursoActivo) &&
      (metodoActivo === "todos" || e.metodo === metodoActivo)
    );
  const tarjetas = visibles.length > 0
    ? visibles.map(([e, i]) => tarjeta(e, i))
    : [crearElemento("p", { clase: "ayuda", texto: "Ningún endpoint coincide con los filtros." })];
  lista.replaceChildren(...tarjetas);
  resumen.textContent = `${visibles.length} endpoints · URL completa = URL base + ruta`;
}

// 3. Comparar la respuesta de DummyJSON con la documentación
function comparar(e, prueba, estado, datos, esError) {
  const codigos = e.respuestas.map((r) => r.codigo);
  const coincide = codigos.includes(estado);
  const marca = (ok) => (ok ? "✓" : "✗");
  const lineas = [
    `• Método: diseño ${e.metodo} · DummyJSON ${prueba.metodo} ${marca(e.metodo === prueba.metodo)}`,
    `• Código: documentado ${codigos.join(", ")} · recibido ${estado} ${marca(coincide)}`,
  ];
  if (datos?.skip !== undefined) lineas.push(`• Paginación: skip=${datos.skip}, limit=${datos.limit}, total=${datos.total}`);
  if (!esError && e.diferencia) lineas.push(`• Diferencia: ${e.diferencia}`);
  return { lineas, coincide };
}

// 4. Probar el endpoint equivalente en DummyJSON (tipo: "prueba" o "error")
async function probar(indice, tipo, salida) {
  const e = endpoints[indice];
  const esError = tipo === "error";
  const prueba = esError ? e.pruebaError : e.prueba;
  const opciones = { method: prueba.metodo, headers: { Accept: "application/json" } };
  if (prueba.cuerpo) {
    opciones.headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(prueba.cuerpo);
  }
  salida.textContent = "Enviando…";
  try {
    const respuesta = await fetch(API_PRUEBA + prueba.ruta, opciones);
    const datos = await respuesta.json();
    const { lineas, coincide } = comparar(e, prueba, respuesta.status, datos, esError);
    const mensaje = datos?.message ? `Mensaje: ${datos.message}\n` : "";
    salida.textContent =
      `${prueba.metodo} ${prueba.ruta} → HTTP ${respuesta.status}\n${mensaje}\n` +
      `COMPARACIÓN CON LA DOCUMENTACIÓN\n${lineas.join("\n")}\n\n` +
      JSON.stringify(datos, null, 2).slice(0, 500);
    salida.className = `resultado ${coincide ? "bien" : "mal"}`;
  } catch (error) {
    salida.textContent = `Sin respuesta: ¿hay internet? ¿abriste con Live Server?\n${error}`;
    salida.className = "resultado mal";
  }
}

// 5. Eventos (delegación)
function actualizar() {
  pintarFiltros();
  pintarEndpoints();
}

filtros.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".filtro");
  if (!boton) return;
  recursoActivo = boton.dataset.recurso;
  actualizar();
});

filtrosMetodo.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".filtro");
  if (!boton) return;
  metodoActivo = boton.dataset.metodo;
  actualizar();
});

lista.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".probar");
  if (!boton) return;
  const salida = boton.parentElement.querySelector(".resultado");
  probar(Number(boton.dataset.indice), boton.dataset.tipo, salida);
});

actualizar();