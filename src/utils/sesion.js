// Manejo centralizado de la sesión del usuario

const CLAVES_SESION = ['token', 'usuario', 'carrito_itlc']

// Borra la sesión (token, usuario y carrito) y regresa al login.
// Se recarga la página completa para que ningún estado en memoria
// (carrito, datos del admin, etc.) quede de la sesión anterior.
export function cerrarSesion(motivo) {
  CLAVES_SESION.forEach(k => localStorage.removeItem(k))
  window.location.replace(motivo ? `/?motivo=${encodeURIComponent(motivo)}` : '/')
}
