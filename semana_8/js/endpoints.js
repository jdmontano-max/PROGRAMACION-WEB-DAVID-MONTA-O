// endpoints.js · Documentación de la API Tienda Tech escrita como DATOS
// Cada objeto responde a un caso planteado: ¿qué recurso?, ¿qué operación?, ¿qué método y ruta?
// "prueba" es el endpoint equivalente en DummyJSON, una API real de práctica.
// Campos opcionales: "nota" (explicación breve), "pruebaError" (prueba que provoca un error)
// y "diferencia" (en qué se distingue DummyJSON de nuestro diseño).

export const API_BASE = "https://api.tiendatech.ec/v1"; // nuestro diseño (todavía no existe)
export const API_PRUEBA = "https://dummyjson.com";      // API pública de práctica

export const endpoints = [
  {
    caso: "El cliente abre la tienda y ve todos los productos.",
    recurso: "productos", operacion: "Leer (lista)", metodo: "GET", ruta: "/productos",
    parametros: [
      { nombre: "limite", en: "consulta", descripcion: "Cuántos productos devolver (por defecto 20)" },
      { nombre: "pagina", en: "consulta", descripcion: "Qué página de resultados mostrar" },
    ],
    cuerpo: null,
    respuestas: [{ codigo: 200, texto: "Lista de productos" }],
    nota: "Paginación en DummyJSON: limit=5 devuelve 5 productos y skip=10 omite los primeros 10 antes de empezar. Se ven los productos 11 al 15 (equivale a la página 3).",
    diferencia: "Diseño: limite/pagina y una lista simple. DummyJSON: limit/skip y un objeto { products, total, skip, limit }.",
    prueba: { metodo: "GET", ruta: "/products?limit=5&skip=10&select=title,price,category" },
  },
  {
    caso: "El cliente abre el detalle de un producto.",
    recurso: "productos", operacion: "Leer (uno)", metodo: "GET", ruta: "/productos/{id}",
    parametros: [{ nombre: "id", en: "ruta", descripcion: "Identificador del producto" }],
    cuerpo: null,
    respuestas: [{ codigo: 200, texto: "El producto" }, { codigo: 404, texto: "No existe un producto con ese id" }],
    diferencia: "Mismos datos, pero DummyJSON usa la ruta /products/{id} y campos en inglés (title, price).",
    prueba: { metodo: "GET", ruta: "/products/1" },
    pruebaError: { metodo: "GET", ruta: "/products/0" },
  },
  {
    caso: "El cliente escribe «teclado» en el buscador.",
    recurso: "productos", operacion: "Leer (búsqueda)", metodo: "GET", ruta: "/productos?buscar={texto}",
    parametros: [{ nombre: "buscar", en: "consulta", descripcion: "Texto que debe aparecer en el nombre" }],
    cuerpo: null,
    respuestas: [{ codigo: 200, texto: "Productos que coinciden (puede ser una lista vacía)" }],
    diferencia: "Diseño: parámetro ?buscar=. DummyJSON: ruta aparte /products/search?q= y respuesta en un objeto { products, ... }.",
    prueba: { metodo: "GET", ruta: "/products/search?q=phone&select=title,price" },
  },
  {
    caso: "El cliente filtra el catálogo por una categoría.",
    recurso: "productos", operacion: "Leer (filtro)", metodo: "GET", ruta: "/productos?categoria={nombre}",
    parametros: [{ nombre: "categoria", en: "consulta", descripcion: "Nombre de la categoría, por ejemplo accesorios" }],
    cuerpo: null,
    respuestas: [{ codigo: 200, texto: "Productos de esa categoría" }],
    diferencia: "Diseño: parámetro ?categoria=. DummyJSON: la categoría va en la ruta /products/category/{nombre}.",
    prueba: { metodo: "GET", ruta: "/products/category/laptops?select=title,price" },
  },
  {
    caso: "La tienda muestra el menú de categorías.",
    recurso: "categorias", operacion: "Leer (lista)", metodo: "GET", ruta: "/categorias",
    parametros: [],
    cuerpo: null,
    respuestas: [{ codigo: 200, texto: "Lista de categorías" }],
    diferencia: "DummyJSON expone /products/category-list y devuelve un arreglo de textos, no objetos.",
    prueba: { metodo: "GET", ruta: "/products/category-list" },
  },
  {
    caso: "El administrador agrega un producto nuevo.",
    recurso: "productos", operacion: "Crear", metodo: "POST", ruta: "/productos",
    parametros: [],
    cuerpo: { nombre: "Parlante Bluetooth", precio: 29.9, categoria: "Accesorios" },
    respuestas: [{ codigo: 201, texto: "Producto creado, con su id nuevo" }, { codigo: 400, texto: "Faltan datos o el JSON está mal" }],
    diferencia: "Diseño: nombre/precio/categoria. DummyJSON: title/price/category en /products/add; devuelve un id nuevo pero no guarda el producto.",
    prueba: { metodo: "POST", ruta: "/products/add", cuerpo: { title: "Parlante Bluetooth", price: 29.9, category: "accessories" } },
  },
  {
    caso: "El administrador cambia solo el precio del teclado.",
    recurso: "productos", operacion: "Actualizar (una parte)", metodo: "PATCH", ruta: "/productos/{id}",
    parametros: [{ nombre: "id", en: "ruta", descripcion: "Identificador del producto" }],
    cuerpo: { precio: 22.5 },
    respuestas: [{ codigo: 200, texto: "Producto actualizado" }, { codigo: 404, texto: "No existe el producto" }],
    diferencia: "DummyJSON acepta PATCH con el campo price y devuelve el producto actualizado, pero el cambio no se guarda.",
    prueba: { metodo: "PATCH", ruta: "/products/1", cuerpo: { price: 22.5 } },
  },
  {
    caso: "El administrador elimina un producto descontinuado.",
    recurso: "productos", operacion: "Eliminar", metodo: "DELETE", ruta: "/productos/{id}",
    parametros: [{ nombre: "id", en: "ruta", descripcion: "Identificador del producto" }],
    cuerpo: null,
    respuestas: [{ codigo: 200, texto: "Producto eliminado" }, { codigo: 404, texto: "No existe el producto" }],
    diferencia: "DummyJSON responde 200 con el producto y los campos extra isDeleted y deletedOn; no lo borra de verdad.",
    prueba: { metodo: "DELETE", ruta: "/products/1" },
  },
  {
    caso: "El cliente confirma su carrito y se registra el pedido.",
    recurso: "pedidos", operacion: "Crear", metodo: "POST", ruta: "/pedidos",
    parametros: [],
    cuerpo: { cliente: 5, envio: "cuenca", items: [{ producto: 2, cantidad: 6 }] },
    respuestas: [{ codigo: 201, texto: "Pedido creado con su número" }, { codigo: 400, texto: "Pedido sin productos" }],
    diferencia: "Diseño: cliente/envio/items. DummyJSON: userId/products{id, quantity} en /carts/add; no tiene el campo envio.",
    prueba: { metodo: "POST", ruta: "/carts/add", cuerpo: { userId: 5, products: [{ id: 2, quantity: 6 }] } },
  },
  {
    caso: "El cliente consulta el estado de su pedido.",
    recurso: "pedidos", operacion: "Leer (uno)", metodo: "GET", ruta: "/pedidos/{id}",
    parametros: [{ nombre: "id", en: "ruta", descripcion: "Número del pedido" }],
    cuerpo: null,
    respuestas: [{ codigo: 200, texto: "El pedido con sus productos y total" }, { codigo: 404, texto: "No existe el pedido" }],
    diferencia: "DummyJSON llama carts a los pedidos (/carts/{id}) y no incluye un campo de estado.",
    prueba: { metodo: "GET", ruta: "/carts/1" },
  },
  {
    caso: "El cliente ve todos sus pedidos.",
    recurso: "pedidos", operacion: "Leer (lista)", metodo: "GET", ruta: "/clientes/{id}/pedidos",
    parametros: [{ nombre: "id", en: "ruta", descripcion: "Identificador del cliente" }],
    cuerpo: null,
    respuestas: [{ codigo: 200, texto: "Lista de pedidos del cliente (puede ser vacía)" }, { codigo: 404, texto: "No existe el cliente" }],
    diferencia: "Diseño: /clientes/{id}/pedidos. DummyJSON: /carts/user/{id}, con respuesta { carts, total, skip, limit }.",
    prueba: { metodo: "GET", ruta: "/carts/user/5" },
  },
];