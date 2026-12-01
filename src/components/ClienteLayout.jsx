// =====================================================================
//  components/ClienteLayout.jsx — Marco de las pantallas del CLIENTE
// ---------------------------------------------------------------------
//  Computadora/tablet: barra superior blanca con logo, secciones y el
//  botón del carrito (con cuántos productos lleva y el total).
//  Celular: barra superior compacta + barra de navegación inferior.
//
//  Uso:
//    <ClienteLayout activo="menu">
//      ...contenido de la pantalla...
//    </ClienteLayout>
//
//  activo: 'inicio' | 'menu' | 'carrito' | 'pedidos'
//  conBarraAccion: true si la pantalla muestra una BarraAccionMovil
//                  (deja espacio abajo para que no tape el contenido)
// =====================================================================

import { Link, useNavigate } from 'react-router-dom'
import Icono from './Icono'
import BarraInferior from './BarraInferior'
import { useCart } from '../context/CartContext'
import { cerrarSesion, usuarioActual } from '../utils/sesion'
import { dinero } from '../utils/formato'
import './ClienteLayout.css'

const SECCIONES = [
  { clave: 'inicio',  texto: 'Inicio',      ruta: '/home',        icono: 'inicio' },
  { clave: 'menu',    texto: 'Menú',        ruta: '/menu',        icono: 'menu' },
  { clave: 'pedidos', texto: 'Mis pedidos', ruta: '/mis-pedidos', icono: 'recibo' },
]

export function Logo() {
  return (
    <Link to="/home" className="cl-logo" aria-label="Cafetería 2 ITLC, inicio">
      <span className="cl-logo-marca"><Icono nombre="cafe" tamano={20} /></span>
      <span className="cl-logo-texto">
        <strong>Cafetería 2</strong>
        <small>ITLC</small>
      </span>
    </Link>
  )
}

export default function ClienteLayout({ activo, conBarraAccion = false, children }) {
  const navigate = useNavigate()
  const { totalItems, totalPrecio } = useCart()
  const usuario = usuarioActual()

  // Barra de navegación inferior (solo se ve en celular)
  const movil = [
    { clave: 'inicio',  texto: 'Inicio',  onClick: () => navigate('/home'),        iconoNombre: 'inicio' },
    { clave: 'menu',    texto: 'Menú',    onClick: () => navigate('/menu'),        iconoNombre: 'menu' },
    { clave: 'carrito', texto: 'Carrito', onClick: () => navigate('/pedido'),      iconoNombre: 'carrito', badge: totalItems },
    { clave: 'pedidos', texto: 'Pedidos', onClick: () => navigate('/mis-pedidos'), iconoNombre: 'recibo' },
    { clave: 'salir',   texto: 'Salir',   onClick: () => cerrarSesion(),           iconoNombre: 'salir' },
  ]

  return (
    <div className={`cl${conBarraAccion ? ' cl-con-accion' : ''}`}>
      <header className="cl-cabecera">
        <div className="cl-cabecera-in">
          <Logo />

          <nav className="cl-nav" aria-label="Secciones">
            {SECCIONES.map(s => (
              <Link key={s.clave} to={s.ruta} className={`cl-nav-item${activo === s.clave ? ' activo' : ''}`}
                aria-current={activo === s.clave ? 'page' : undefined}>
                {s.texto}
              </Link>
            ))}
          </nav>

          <div className="cl-cabecera-der">
            <Link to="/pedido" className={`cl-carrito${activo === 'carrito' ? ' activo' : ''}`} aria-label={`Carrito: ${totalItems} productos`}>
              <span className="cl-carrito-icono">
                <Icono nombre="carrito" tamano={20} />
                {totalItems > 0 && <span className="cl-carrito-num">{totalItems > 99 ? '99+' : totalItems}</span>}
              </span>
              <span className="cl-carrito-total">{totalItems > 0 ? dinero(totalPrecio) : 'Carrito'}</span>
            </Link>
            <div className="cl-usuario">
              <span className="cl-avatar" title={`${usuario?.nombre || ''} ${usuario?.apellido || ''}`}>
                {(usuario?.nombre || '?').charAt(0).toUpperCase()}
              </span>
              <button type="button" className="cl-salir" onClick={() => cerrarSesion()} title="Cerrar sesión" aria-label="Cerrar sesión">
                <Icono nombre="salir" tamano={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="cl-main">{children}</main>

      <BarraInferior items={movil} activo={activo} />
    </div>
  )
}
