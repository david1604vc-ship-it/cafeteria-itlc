// =====================================================================
//  utils/catalogo.js — Ícono y color de cada producto y categoría
// ---------------------------------------------------------------------
//  Cuando un producto NO tiene foto, se muestra una tarjeta de color con
//  un ícono. Aquí se decide cuál, según su subcategoría o su categoría.
//  (La base de datos guarda emojis en categorias.icono; ya no se usan.)
// =====================================================================

// Subcategoría → ícono
const ICONO_SUB = {
  sandwich: 'sandwich', torta: 'sandwich',
  tacos: 'cubiertos', antojitos: 'cubiertos', platillos: 'cubiertos',
  ensaladas: 'ensalada', combos: 'paquete',
  cafe: 'cafe', frappe: 'vaso',
  jugos: 'citrico', jugo: 'citrico',
  licuados: 'leche', licuado: 'leche',
  pasteles: 'rebanada', pastel: 'rebanada',
  panes: 'pastel', muffin: 'pastel', postres: 'pastel',
  bebidas: 'refresco', refresco: 'refresco',
  botanas: 'bolsa', botana: 'bolsa',
  dulces: 'galleta', dulce: 'galleta',
}

// Categoría → ícono y color de la tarjeta
const CATEGORIA = {
  Comida:      { icono: 'cubiertos', fondo: '#fff3e6', color: '#c2610c' },
  Bebidas:     { icono: 'cafe',      fondo: '#e6f6f8', color: '#00838f' },
  Postres:     { icono: 'rebanada',  fondo: '#fdecf3', color: '#ad1457' },
  Otros:       { icono: 'bolsa',     fondo: '#eef1f7', color: '#3f51b5' },
  Promociones: { icono: 'etiqueta',  fondo: '#fff8e1', color: '#a15c00' },
}
const POR_DEFECTO = { icono: 'cubiertos', fondo: '#eef4f5', color: '#4b6b71' }

export const estiloCategoria = (nombreCategoria) => CATEGORIA[nombreCategoria] || POR_DEFECTO

export const iconoCategoria = (nombreCategoria) => estiloCategoria(nombreCategoria).icono

export const iconoProducto = (prod) =>
  ICONO_SUB[(prod?.subcategoria || '').toLowerCase()] || iconoCategoria(prod?.categoria)

// ¿imagen_url es una foto (URL) o un emoji viejo?
export const esFoto = (valor) => /^(https?:\/\/|\/)/i.test(String(valor || '').trim())

// "sandwich" → "Sándwich" (para mostrar subcategorías)
const NOMBRE_SUB = {
  sandwich: 'Sándwiches', torta: 'Tortas', tacos: 'Tacos', antojitos: 'Antojitos',
  platillos: 'Platillos', ensaladas: 'Ensaladas', combos: 'Combos',
  cafe: 'Café', frappe: 'Frappés', jugos: 'Jugos', licuados: 'Licuados',
  pasteles: 'Pasteles', panes: 'Panes', postres: 'Postres',
  bebidas: 'Bebidas', botanas: 'Botanas', dulces: 'Dulces',
}
export const nombreSubcategoria = (sub) =>
  NOMBRE_SUB[sub] || (sub ? sub.charAt(0).toUpperCase() + sub.slice(1) : '')
