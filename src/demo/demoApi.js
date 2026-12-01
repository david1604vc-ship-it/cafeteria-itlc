// MODO DEMO DE EMERGENCIA --------------------------------------------------
// Cuando el backend real (Render) no responde (red caída o error 5xx),
// el interceptor de src/api/axios.js consulta esta función para responder
// con datos locales. Así la app se puede presentar aunque la API esté caída.
// Si el backend vuelve, se usa el real sin cambiar nada de código.

// ── Datos demo ────────────────────────────────────────────────────────────

const categorias = [
  { id_categoria: 1, nombre: 'Comida', icono: '🍽️' },
  { id_categoria: 2, nombre: 'Bebidas', icono: '🥤' },
  { id_categoria: 3, nombre: 'Postres', icono: '🍰' },
  { id_categoria: 4, nombre: 'Otros', icono: '🛍️' },
  { id_categoria: 5, nombre: 'Promociones', icono: '🏷️' },
]

let productos = [
  // Comida
  { id_producto: 1, id_categoria: 1, categoria: 'Comida', subcategoria: 'sandwich', nombre: 'Club Sándwich', descripcion: 'Jamón, queso manchego, aguacate y mayonesa en pan tostado.', precio: 55.0, unidad: 'piezas', disponible: 1 },
  { id_producto: 2, id_categoria: 1, categoria: 'Comida', subcategoria: 'torta', nombre: 'Torta Cubana', descripcion: 'Jamón, queso oaxaca, milanesa, aguacate y frijoles.', precio: 60.0, unidad: 'piezas', disponible: 1 },
  { id_producto: 3, id_categoria: 1, categoria: 'Comida', subcategoria: 'antojitos', nombre: 'Tacos de Guisado (3)', descripcion: 'Tres tacos con guisado del día, salsa y cebollita.', precio: 50.0, unidad: 'ordenes', disponible: 1 },
  { id_producto: 4, id_categoria: 1, categoria: 'Comida', subcategoria: 'combos', nombre: 'Combo Práctico', descripcion: 'Sándwich de jamón + bebida pequeña.', precio: 85.0, unidad: 'combos', disponible: 1 },
  { id_producto: 5, id_categoria: 1, categoria: 'Comida', subcategoria: 'sandwich', nombre: 'Tuna Melt', descripcion: 'Atún con queso fundido en pan integral.', precio: 58.0, unidad: 'piezas', disponible: 1 },
  { id_producto: 6, id_categoria: 1, categoria: 'Comida', subcategoria: 'otros', nombre: 'Papas Gajo', descripcion: 'Papas en gajo asadas con sal y pimienta.', precio: 35.0, unidad: 'ordenes', disponible: 1 },
  // Bebidas
  { id_producto: 7, id_categoria: 2, categoria: 'Bebidas', subcategoria: 'cafe', nombre: 'Latte', descripcion: 'Espresso con leche vaporizada, caliente o helado.', precio: 35.0, unidad: 'tazas', disponible: 1 },
  { id_producto: 8, id_categoria: 2, categoria: 'Bebidas', subcategoria: 'frappe', nombre: 'Frappe Oreo', descripcion: 'Blended con galleta Oreo y crema batida.', precio: 48.0, unidad: 'vasos', disponible: 1 },
  { id_producto: 9, id_categoria: 2, categoria: 'Bebidas', subcategoria: 'jugo', nombre: 'Jugo de Naranja', descripcion: 'Naranja recién exprimida desde el bar.', precio: 25.0, unidad: 'vasos', disponible: 1 },
  { id_producto: 10, id_categoria: 2, categoria: 'Bebidas', subcategoria: 'licuado', nombre: 'Licuado de Fresa', descripcion: 'Fresa natural con leche entera.', precio: 32.0, unidad: 'vasos', disponible: 1 },
  // Postres
  { id_producto: 11, id_categoria: 3, categoria: 'Postres', subcategoria: 'pastel', nombre: 'Red Velvet', descripcion: 'Torta de red velvet con betún de queso crema.', precio: 55.0, unidad: 'rebanadas', disponible: 1 },
  { id_producto: 12, id_categoria: 3, categoria: 'Postres', subcategoria: 'muffin', nombre: 'Muffin de Vainilla', descripcion: 'Esponjoso, horneado en el día.', precio: 28.0, unidad: 'piezas', disponible: 1 },
  // Otros
  { id_producto: 13, id_categoria: 4, categoria: 'Otros', subcategoria: 'refresco', nombre: 'Refresco Mineral', descripcion: 'Botella individual de vidrio.', precio: 20.0, unidad: 'botellas', disponible: 1 },
  { id_producto: 14, id_categoria: 4, categoria: 'Otros', subcategoria: 'botana', nombre: 'Papitas', descripcion: 'Bolsa individual de papas.', precio: 18.0, unidad: 'bolsas', disponible: 1 },
  { id_producto: 15, id_categoria: 4, categoria: 'Otros', subcategoria: 'dulce', nombre: 'Chocolate', descripcion: 'Barrita de chocolate semiamargo.', precio: 15.0, unidad: 'piezas', disponible: 1 },
  // Promociones
  { id_producto: 16, id_categoria: 5, categoria: 'Promociones', subcategoria: 'combos', nombre: '2x1 en Café', descripcion: 'Lunes y martes: dos cafés por uno.', precio: 35.0, unidad: 'promos', disponible: 1 },
  { id_producto: 17, id_categoria: 5, categoria: 'Promociones', subcategoria: 'combos', nombre: 'Combo Estudiante', descripcion: 'Taco + agua fresca con descuento.', precio: 45.0, unidad: 'promos', disponible: 1 },
]

const promociones = [
  { id_promocion: 1, titulo: 'Combo del día', descripcion: 'Sándwich + bebida pequeñas al mejor precio.', descuento: 'Combo', producto_nombre: 'Combo Práctico' },
  { id_promocion: 2, titulo: 'Miércoles de café', descripcion: '20% de descuento en cafés calientes.', descuento: '20% OFF', producto_nombre: 'Latte' },
]

let usuarios = [
  { id_usuario: 1, nombre: 'María Fernanda', apellido: 'López', telefono: '5500000000', rol: 'administrador', activo: 1 },
  { id_usuario: 2, nombre: 'Carlos', apellido: 'Hernández', telefono: '5512345678', rol: 'cliente', activo: 1 },
  { id_usuario: 3, nombre: 'Laura', apellido: 'Guzmán', telefono: '5543210987', rol: 'cliente', activo: 1 },
  { id_usuario: 4, nombre: 'Pedro', apellido: 'Ramírez', telefono: '5599887766', rol: 'cliente', activo: 0 },
]

let pedidos = [
  {
    id_pedido: 101, folio: '#1041', total: 90.0, estado: 'entregado', metodo_pago: 'efectivo',
    nota: '', creado_en: new Date(Date.now() - 3600e3 * 2).toISOString(),
    id_usuario: 2, nombre: 'Carlos', apellido: 'Hernández', telefono: '5512345678',
    productos: [{ nombre: 'Club Sándwich', cantidad: 1, precio: 55 }, { nombre: 'Latte', cantidad: 1, precio: 35 }],
  },
  {
    id_pedido: 102, folio: '#1042', total: 92.0, estado: 'preparando', metodo_pago: 'tarjeta',
    nota: 'Sin cebolla, extra salsa', creado_en: new Date(Date.now() - 3600e3).toISOString(),
    id_usuario: 3, nombre: 'Laura', apellido: 'Guzmán', telefono: '5543210987',
    productos: [{ nombre: 'Torta Cubana', cantidad: 1, precio: 60 }, { nombre: 'Licuado de Fresa', cantidad: 1, precio: 32 }],
  },
  {
    id_pedido: 103, folio: '#1043', total: 48.0, estado: 'pendiente', metodo_pago: 'efectivo',
    nota: '', creado_en: new Date().toISOString(),
    id_usuario: 4, nombre: 'Pedro', apellido: 'Ramírez', telefono: '5599887766',
    productos: [{ nombre: 'Frappe Oreo', cantidad: 1, precio: 48 }],
  },
]

let proximoPedidoId = 104

function totalDelPedido() {
  return pedidos
    .filter(p => p.estado !== 'cancelado')
    .reduce((a, b) => a + Number(b.total), 0)
}

function slug() {
  return '#' + String(Math.floor(1000 + Math.random() * 9000))
}

// ── Resolvedor ------------------------------------------------------------
// Devuelve el objeto de respuesta simulada para una petición, o null si no
// hay demo para esa ruta (y se propaga el error real).

export function resolverDemo(method, url, dataRaw) {
  const m = String(method || 'get').toLowerCase()
  const u = String(url || '').replace(/\?.*$/, '').replace(/\/+$/, '')
  let body = dataRaw
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  body = body || {}

  // POST /pedidos
  if (m === 'post' && u === '/pedidos') {
    const items = (body.productos || []).map(it => {
      const prod = productos.find(x => x.id_producto === Number(it.id_producto))
      return prod
        ? { nombre: prod.nombre, cantidad: it.cantidad, precio: Number(prod.precio) }
        : { nombre: 'Producto', cantidad: it.cantidad, precio: 0 }
    })
    const total = items.reduce((a, b) => a + Number(b.precio) * Number(b.cantidad), 0)
    const nuevo = {
      id_pedido: proximoPedidoId,
      folio: slug(),
      total,
      estado: 'pendiente',
      metodo_pago: body.metodo_pago || 'efectivo',
      nota: body.nota || '',
      creado_en: new Date().toISOString(),
      nombre: 'Tú (demo)',
      apellido: '',
      telefono: '',
      productos: items,
    }
    pedidos = [nuevo, ...pedidos]
    return { folio: nuevo.folio, total, id_pedido: proximoPedidoId++ }
  }

  // Auth
  if (m === 'post' && u === '/auth/login') {
    const tel = String(body.telefono || '')
    const base = usuarios.find(x => x.telefono === tel)
    const usuario = base
      ? { ...base }
      : { id_usuario: 99, nombre: 'Usuario', apellido: 'Demo', telefono: tel || '55-Demo', rol: 'cliente', activo: 1 }
    return { token: 'token-demo', usuario }
  }
  if (m === 'post' && u === '/auth/registro') {
    usuarios = [...usuarios, {
      id_usuario: 50 + usuarios.length,
      nombre: body.nombre || 'Nuevo',
      apellido: body.apellido || '',
      telefono: body.telefono || '',
      rol: 'cliente',
      activo: 1,
    }]
    return { mensaje: 'ok' }
  }
  if (m === 'post' && (u === '/auth/recuperar/enviar' || u === '/auth/recuperar/verificar' || u === '/auth/recuperar/restablecer')) {
    return { mensaje: 'ok' }
  }

  // Menú
  if (m === 'get' && u === '/menu/categorias') return categorias
  if (m === 'get' && (u === '/menu/productos' || u === '/menu/admin/productos')) return productos
  if (m === 'get' && u === '/menu/promociones') return promociones
  if (m === 'post' && u === '/menu/productos') {
    const nuevo = { id_producto: 100 + productos.length, disponible: 1, ...body }
    productos = [...productos, nuevo]
    return nuevo
  }

  // Admin: stats / usuarios / pedidos
  if (m === 'get' && u === '/pedidos/stats/hoy') {
    const deHoy = pedidos.filter(p => p.estado !== 'cancelado')
    return {
      ventas_dia: totalDelPedido(),
      pedidos_dia: deHoy.length,
      productos_vendidos: deHoy.reduce((a, b) => a + (b.productos || []).reduce((x, y) => x + Number(y.cantidad), 0), 0),
    }
  }
  if (m === 'get' && u === '/pedidos/todos') return pedidos
  // "Mis pedidos" del cliente en modo demo: los que hizo en esta sesión
  if (m === 'get' && u === '/pedidos/mis') {
    return pedidos.filter(x => x.nombre === 'Tú (demo)').map(x => ({ ...x, estado_pago: 'pendiente' }))
  }
  if (m === 'get' && u === '/usuarios') return usuarios

  // Mutaciones demo
  if (m === 'put' && u.startsWith('/menu/productos/')) {
    const id = Number(u.split('/').pop())
    productos = productos.map(p => (p.id_producto === id ? { ...p, ...body } : p))
    return { mensaje: 'ok' }
  }
  if (m === 'put' && u.startsWith('/usuarios/')) {
    const partes = u.split('/').filter(Boolean)
    if (partes[2] !== 'estado' && partes[2] !== 'desbloquear') return { mensaje: 'ok' }
    usuarios = usuarios.map(x =>
      x.id_usuario === Number(partes[1])
        ? { ...x, activo: partes[2] === 'desbloquear' ? 1 : (body.activo ?? 1) }
        : x
    )
    return { mensaje: 'ok' }
  }
  if (m === 'put' && u.startsWith('/pedidos/')) {
    const partes = u.split('/').filter(Boolean)
    pedidos = pedidos.map(x =>
      x.id_pedido === Number(partes[1]) ? { ...x, estado: body.estado ?? x.estado } : x
    )
    return { mensaje: 'ok' }
  }
  if (m === 'delete' && u.startsWith('/usuarios/')) {
    const id = Number(u.split('/').pop())
    usuarios = usuarios.filter(x => x.id_usuario !== id)
    return { mensaje: 'ok' }
  }
  if (m === 'delete' && u.startsWith('/menu/productos/')) {
    const id = Number(u.split('/').pop())
    productos = productos.filter(x => x.id_producto !== id)
    return { mensaje: 'ok' }
  }
  if (m === 'delete' && u.startsWith('/pedidos/')) {
    const id = Number(u.split('/').pop())
    pedidos = pedidos.filter(x => x.id_pedido !== id)
    return { mensaje: 'ok' }
  }

  return null
}
