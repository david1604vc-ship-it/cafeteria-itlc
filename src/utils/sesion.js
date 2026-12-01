// =====================================================================
//  utils/sesion.js — Manejo centralizado de la sesión del usuario
// ---------------------------------------------------------------------
//  Al iniciar sesión, Login.jsx guarda en localStorage (memoria del
//  navegador que sobrevive a recargar la página):
//    token   → el JWT que el backend pide en cada petición
//    usuario → { id_usuario, nombre, apellido, telefono, rol }
//
//  OJO: lo que está en localStorage se puede modificar desde el navegador.
//  Por eso el frontend solo lo usa para decidir QUÉ PANTALLA mostrar; quien
//  de verdad decide qué puede hacer cada rol es el backend, que revisa el
//  token en cada petición (middleware/auth.js).
// =====================================================================

const CLAVES_SESION = ['token', 'usuario', 'carrito_itlc']

// Pantalla principal de cada rol
const INICIO_POR_ROL = {
  administrador: '/admin',
  cocina:        '/cocina',
  cajero:        '/caja',
  cliente:       '/home',
}

// A dónde mandar al usuario después de iniciar sesión
export function rutaInicioPorRol(rol) {
  return INICIO_POR_ROL[rol] || '/home'
}

// Usuario guardado (o null si no hay sesión o el dato está corrupto)
export function usuarioActual() {
  if (!localStorage.getItem('token')) return null
  try {
    return JSON.parse(localStorage.getItem('usuario') || 'null')
  } catch {
    return null
  }
}

// Borra la sesión (token, usuario y carrito) y regresa al login.
// Se recarga la página completa para que ningún estado en memoria
// (carrito, datos del admin, etc.) quede de la sesión anterior.
export function cerrarSesion(motivo) {
  CLAVES_SESION.forEach(k => localStorage.removeItem(k))
  window.location.replace(motivo ? `/?motivo=${encodeURIComponent(motivo)}` : '/')
}
