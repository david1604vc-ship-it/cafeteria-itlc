import { useNavigate } from 'react-router-dom'
import { cerrarSesion } from '../utils/sesion'
import { useCart } from '../context/CartContext'
import BarraInferior from './BarraInferior'

// Menú lateral de las páginas del cliente (Inicio, Menú, Pedido, Pago).
// Cada página tiene su propia hoja de estilos con un prefijo distinto,
// así que aquí solo cambian los nombres de clase según la variante.
const VARIANTES = {
  home: {
    id: 'sidebar', root: 'sidebar', brand: 'sidebar-brand', brandIcon: 'brand-icon', brandLabel: 'brand-label',
    nav: 'sidebar-nav', item: 'nav-item', icon: 'nav-icon', label: 'nav-label',
    footer: 'sidebar-footer', logout: 'logout-btn', logoutLabel: 'logout-label', textoSalir: 'Cerrar sesión',
  },
  mn: {
    id: 'sidebar', root: 'mn-sidebar', brand: 'mn-brand', brandIcon: 'mn-brand-icon', brandLabel: 'mn-brand-label',
    nav: 'mn-nav', item: 'mn-nav-item', icon: 'mn-nav-icon', label: 'mn-nav-label',
    footer: 'mn-footer', logout: 'mn-logout', logoutLabel: 'mn-logout-label', textoSalir: 'Cerrar sesión',
  },
  pd: {
    id: undefined, root: 'pd-sidebar', brand: 'pd-brand', brandIcon: 'pd-brand-icon', brandLabel: 'pd-brand-label',
    nav: 'pd-nav', item: 'pd-nav-item', icon: 'pd-nav-icon', label: 'pd-nav-label',
    footer: 'pd-footer', logout: 'pd-logout', logoutLabel: 'pd-logout-label', textoSalir: 'Cerrar sesión',
  },
}

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }

const ICONO_SALIR = <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>

// "Cuenta" se quitó: no tenía página y el botón no hacía nada.
const ITEMS = [
  {
    clave: 'inicio', texto: 'Inicio', ruta: '/home',
    icono: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
  },
  {
    clave: 'menu', texto: 'Menú', ruta: '/menu',
    icono: <><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></>,
  },
  {
    clave: 'pedidos', texto: 'Carrito', ruta: '/pedido',
    icono: <><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></>,
  },
  {
    clave: 'pagos', texto: 'Pagar', ruta: '/pago',
    icono: <><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
  },
]

export default function ClienteSidebar({ variante = 'pd', activo }) {
  const navigate = useNavigate()
  const { totalItems } = useCart()
  const c = VARIANTES[variante]

  const itemsMovil = [
    ...ITEMS.map(it => ({
      ...it,
      onClick: () => navigate(it.ruta),
      badge: it.clave === 'pedidos' ? totalItems : 0,
    })),
    { clave: 'salir', texto: 'Salir', icono: ICONO_SALIR, onClick: () => cerrarSesion() },
  ]

  return (
    <>
    <BarraInferior items={itemsMovil} activo={activo} />
    <div className={c.root} id={c.id}>
      <div className={c.brand}>
        <span className={c.brandIcon}>☕</span>
        <span className={c.brandLabel}>Cafetería</span>
      </div>
      <nav className={c.nav}>
        {ITEMS.map(it => {
          const esActivo = it.clave === activo
          const navegar = esActivo ? undefined : () => navigate(it.ruta)
          return (
            <div
              key={it.clave}
              className={`${c.item}${esActivo ? ' active' : ''}`}
              data-label={it.texto}
              onClick={navegar}
            >
              <svg className={c.icon} {...svg}>{it.icono}</svg>
              <span className={c.label}>{it.texto}</span>
            </div>
          )
        })}
      </nav>
      <div className={c.footer}>
        <div className={c.logout} onClick={() => cerrarSesion()}>
          <svg className={c.icon} {...svg}>{ICONO_SALIR}</svg>
          <span className={c.logoutLabel}>{c.textoSalir}</span>
        </div>
      </div>
    </div>
    </>
  )
}
