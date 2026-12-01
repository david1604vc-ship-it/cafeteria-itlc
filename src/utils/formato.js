// =====================================================================
//  utils/formato.js — Funciones para mostrar datos de forma bonita
// ---------------------------------------------------------------------
//  Son "funciones puras": reciben un valor y devuelven un texto, sin
//  tocar nada más. Se usan en Cocina, Caja y Admin.
// =====================================================================

// 1234.5 → "$1,234.50"
export const dinero = (n) =>
  '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Fecha → "02:35 p.m."
export const horaCorta = (fecha) =>
  new Date(fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })

// Minutos que han pasado desde "fecha" hasta "ahora"
export const minutosDesde = (fecha, ahora = Date.now()) =>
  Math.max(0, Math.floor((ahora - new Date(fecha).getTime()) / 60000))

// 0 → "ahora", 5 → "hace 5 min", 75 → "hace 1 h 15 min"
export const haceCuanto = (fecha, ahora = Date.now()) => {
  const min = minutosDesde(fecha, ahora)
  if (min < 1) return 'ahora'
  if (min < 60) return `hace ${min} min`
  const h = Math.floor(min / 60)
  return `hace ${h} h${min % 60 ? ` ${min % 60} min` : ''}`
}

// Textos para mostrar (la BD guarda las claves en minúsculas)
export const ETIQUETA_ESTADO = {
  pendiente:  'Nuevo',
  preparando: 'En preparación',
  listo:      'Listo',
  entregado:  'Entregado',
  cancelado:  'Cancelado',
}

export const ETIQUETA_METODO = {
  efectivo: 'Efectivo',
  tarjeta:  'Tarjeta',
  qr:       'QR / CoDi',
}

export const ETIQUETA_PAGO = {
  pendiente: 'Por cobrar',
  pagado:    'Pagado',
  cancelado: 'Cancelado',
  reembolso: 'Reembolsar',
}

export const ETIQUETA_ROL = {
  administrador: 'Administrador',
  cliente:       'Cliente',
  cocina:        'Cocina',
  cajero:        'Cajero',
}
