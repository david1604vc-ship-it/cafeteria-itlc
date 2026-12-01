// =====================================================================
//  components/MenuCuenta.jsx — Botón de la cuenta del cliente
// ---------------------------------------------------------------------
//  Muestra quién inició sesión: avatar con la inicial + nombre.
//  Al tocarlo abre un menú con el nombre completo, el teléfono, acceso a
//  "Mis pedidos" y "Cerrar sesión".
//  Se cierra al tocar fuera o con la tecla Esc.
// =====================================================================

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icono from './Icono'
import { cerrarSesion, usuarioActual } from '../utils/sesion'
import { ETIQUETA_ROL } from '../utils/formato'

// 5512345678 → "55 1234 5678"
const formatoTelefono = (t) => String(t || '').replace(/^(\d{2})(\d{4})(\d{4})$/, '$1 $2 $3')

export default function MenuCuenta() {
  const usuario = usuarioActual()
  const [abierto, setAbierto] = useState(false)
  const caja = useRef(null)

  useEffect(() => {
    if (!abierto) return
    const fuera = (e) => { if (!caja.current?.contains(e.target)) setAbierto(false) }
    const tecla = (e) => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [abierto])

  const nombre = usuario?.nombre?.split(' ')[0] || 'Mi cuenta'
  const completo = [usuario?.nombre, usuario?.apellido].filter(Boolean).join(' ')

  return (
    <div className="mc" ref={caja}>
      <button
        type="button"
        className={`mc-boton${abierto ? ' abierto' : ''}`}
        onClick={() => setAbierto(a => !a)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label={`Cuenta de ${completo || 'usuario'}`}
      >
        <span className="mc-avatar">{(usuario?.nombre || '?').charAt(0).toUpperCase()}</span>
        <span className="mc-nombre">{nombre}</span>
        <Icono nombre="flechaDer" tamano={14} className="mc-flecha" />
      </button>

      {abierto && (
        <div className="mc-panel" role="menu">
          <div className="mc-datos">
            <span className="mc-avatar mc-avatar-grande">{(usuario?.nombre || '?').charAt(0).toUpperCase()}</span>
            <div>
              <strong>{completo || 'Usuario'}</strong>
              {usuario?.telefono && <span>{formatoTelefono(usuario.telefono)}</span>}
              {usuario?.rol && usuario.rol !== 'cliente' && <span className="mc-rol">{ETIQUETA_ROL[usuario.rol]}</span>}
            </div>
          </div>
          <Link to="/mis-pedidos" className="mc-opcion" role="menuitem" onClick={() => setAbierto(false)}>
            <Icono nombre="recibo" tamano={18} /> Mis pedidos
          </Link>
          <Link to="/pedido" className="mc-opcion" role="menuitem" onClick={() => setAbierto(false)}>
            <Icono nombre="carrito" tamano={18} /> Mi carrito
          </Link>
          <button type="button" className="mc-opcion mc-salir" role="menuitem" onClick={() => cerrarSesion()}>
            <Icono nombre="salir" tamano={18} /> Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
