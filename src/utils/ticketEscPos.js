// Genera el comando ESC/POS de un ticket para papel de 57 mm.
// Papel 57 mm → ancho imprimible ≈ 48 mm → 32 columnas (Font A 12x24).

const COLS = 32
const ESC = 0x1b
const GS = 0x1d

// Quita acentos/ñ para evitar caracteres rotos: casi todas las impresoras
// térmicas económicas usan CP437/CP850 y no respetan UTF-8.
function sinAcentos(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ñ/gi, 'n')
}

function texto(bytes, str) {
  const limpio = sinAcentos(str)
  for (let i = 0; i < limpio.length; i++) bytes.push(limpio.charCodeAt(i) & 0xff)
}

function lineaPunteada(bytes, total = COLS) {
  texto(bytes, '-'.repeat(total) + '\n')
}

// Línea de dos columnas: texto a la izquierda, valor a la derecha.
function lineaDosColumnas(bytes, izq, der, ancho = COLS) {
  const derLimpio = sinAcentos(der)
  const izqRecortado = sinAcentos(izq).slice(0, Math.max(0, ancho - derLimpio.length))
  const relleno = ancho - izqRecortado.length - derLimpio.length
  texto(bytes, izqRecortado + ' '.repeat(Math.max(1, relleno)) + derLimpio + '\n')
}

// Renglón de producto: nombre envuelto + cantidad y precio alineados.
function lineaProducto(bytes, nombre, cantidad, precio) {
  const cant = String(cantidad)
  const precioStr = '$' + Number(precio).toFixed(2)
  // Reservamos: nombre 19 | espacio 1 | cant 3 | espacio 1 | precio 8 = 32
  const ANCHO_NOMBRE = 19
  let restante = sinAcentos(nombre)
  let primeraLinea = true
  while (restante.length > 0 || primeraLinea) {
    const parte = restante.slice(0, ANCHO_NOMBRE).padEnd(primeraLinea ? ANCHO_NOMBRE : ANCHO_NOMBRE + 7)
    restante = restante.slice(ANCHO_NOMBRE)
    texto(bytes, parte + ' ' + (primeraLinea ? cant.padStart(3) : '   ').padEnd(4) + ' ' + (primeraLinea ? precioStr.padStart(8) : ' '.repeat(8)) + '\n')
    primeraLinea = false
    if (restante.length === 0) break
  }
}

function envolver(bytes, str, ancho) {
  const palabras = sinAcentos(str).split(/\s+/).filter(Boolean)
  let linea = ''
  for (const palabra of palabras) {
    if ((linea + ' ' + palabra).trim().length > ancho) {
      if (linea) texto(bytes, linea + '\n')
      linea = palabra
    } else {
      linea = (linea ? linea + ' ' : '') + palabra
    }
  }
  if (linea) texto(bytes, linea + '\n')
}

/**
 * Construye el ticket completo como Uint8Array lista para enviar.
 * datos = { folio, fecha, hora, items: [{n, qty, p}], total, nota, metodo }
 */
export function construirTicket(datos) {
  const bytes = []

  // Inicializar impresora
  bytes.push(ESC, 0x40) // ESC @

  // Encabezado centrado, doble tamaño + negritas
  bytes.push(ESC, 0x61, 0x01) // ESC a 1 (centrar)
  bytes.push(ESC, 0x21, 0x30) // ESC ! 0x30 (doble alto+ancho, negritas)
  texto(bytes, 'CAFETERIA 2 ITLC\n')
  bytes.push(ESC, 0x21, 0x00) // ESC ! 0 (normal)
  texto(bytes, '\n')

  // Alinear a la izquierda
  bytes.push(ESC, 0x61, 0x00)
  lineaDosColumnas(bytes, 'Folio:', datos.folio)
  lineaDosColumnas(bytes, 'Fecha:', datos.fecha)
  lineaDosColumnas(bytes, 'Hora:', datos.hora)
  if (datos.metodo) lineaDosColumnas(bytes, 'Pago:', datos.metodo)
  lineaPunteada(bytes)

  // Encabezado de columnas
  bytes.push(ESC, 0x21, 0x08) // negritas
  texto(bytes, 'Producto'.padEnd(20) + 'Cant.'.padStart(4) + '  ' + 'Precio'.padStart(6) + '\n')
  bytes.push(ESC, 0x21, 0x00)

  for (const it of datos.items || []) {
    lineaProducto(bytes, it.n, it.qty, it.p)
  }

  lineaPunteada(bytes)
  bytes.push(ESC, 0x21, 0x20) // doble altura
  lineaDosColumnas(bytes, 'TOTAL', '$' + Number(datos.total).toFixed(2))
  bytes.push(ESC, 0x21, 0x00)

  if (datos.nota) {
    lineaPunteada(bytes)
    texto(bytes, 'Nota:\n')
    envolver(bytes, datos.nota, COLS)
  }

  // Pie
  bytes.push(ESC, 0x61, 0x01)
  texto(bytes, '\nGRACIAS POR SU COMPRA\n\n')

  // Alimentar papel y cortar (corte parcial)
  bytes.push(0x0a, 0x0a, 0x0a)
  bytes.push(GS, 0x56, 0x42, 0x00)

  return new Uint8Array(bytes)
}
