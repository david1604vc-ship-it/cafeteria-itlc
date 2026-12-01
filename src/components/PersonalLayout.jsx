// =====================================================================
//  components/PersonalLayout.jsx — Marco de las pantallas del PERSONAL
//  (cocina y cajero)
// ---------------------------------------------------------------------
//  Da a cada pantalla:
//    - un menú lateral oscuro (computadora/tablet) o una barra inferior
//      (celular) con las secciones de ese rol
//    - un encabezado con título, el nombre del usuario y la hora
//    - un aviso cuando no hay conexión con el servidor
//
//  Uso:
//    <PersonalLayout titulo="Cocina" rol="cocina" secciones={[...]} activa="pedidos">
//      ...contenido...
//    </PersonalLayout>
//
//  secciones: [{ clave, texto, icono (JSX de <svg>), badge? }]
// =====================================================================

import './PersonalLayout.css'
import BarraInferior from './BarraInferior'
import Icono from './Icono'
import { cerrarSesion, usuarioActual } from '../utils/sesion'
import { ETIQUETA_ROL } from '../utils/formato'
import { useAhora } from '../hooks/useSondeo'

const ICONO_SALIR = <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>

const svgProps = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }

export default function PersonalLayout({
  titulo, subtitulo, rol, secciones = [], activa, onCambiarSeccion,
  acciones, sinConexion, children,
}) {
  const usuario = usuarioActual()
  const ahora = useAhora(15000)
  const hora = new Date(ahora).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })

  // Para la barra inferior del celular: las secciones + "Salir"
  const itemsMovil = [
    ...secciones.map(s => ({ ...s, onClick: () => onCambiarSeccion?.(s.clave) })),
    { clave: 'salir', texto: 'Salir', icono: ICONO_SALIR, onClick: () => cerrarSesion() },
  ]

  return (
    <div className="ps">
      {/* ── Menú lateral (pantallas grandes) ── */}
      <aside className="ps-lateral">
        <div className="ps-marca">
          <span className="ps-marca-icono"><Icono nombre="cafe" tamano={22} /></span>
          <div>
            <div className="ps-marca-nombre">Cafetería 2</div>
            <div className="ps-marca-rol">{ETIQUETA_ROL[rol] || rol}</div>
          </div>
        </div>

        <nav className="ps-nav">
          {secciones.map(s => (
            <button
              key={s.clave}
              type="button"
              className={`ps-nav-item${s.clave === activa ? ' activo' : ''}`}
              onClick={() => onCambiarSeccion?.(s.clave)}
            >
              <svg className="ps-nav-icono" {...svgProps}>{s.icono}</svg>
              <span>{s.texto}</span>
              {s.badge > 0 && <span className="ps-nav-badge">{s.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="ps-usuario">
          <div className="ps-avatar">{(usuario?.nombre || '?').charAt(0)}</div>
          <div className="ps-usuario-datos">
            <div className="ps-usuario-nombre">{usuario?.nombre} {usuario?.apellido}</div>
            <div className="ps-usuario-rol">{ETIQUETA_ROL[usuario?.rol] || ''}</div>
          </div>
          <button type="button" className="ps-salir" onClick={() => cerrarSesion()} title="Cerrar sesión" aria-label="Cerrar sesión">
            <svg {...svgProps}>{ICONO_SALIR}</svg>
          </button>
        </div>
      </aside>

      {/* ── Contenido ── */}
      <main className="ps-main">
        <header className="ps-encabezado">
          <div>
            <h1 className="ps-titulo">{titulo}</h1>
            {subtitulo && <p className="ps-subtitulo">{subtitulo}</p>}
          </div>
          <div className="ps-encabezado-der">
            {acciones}
            <span className="ps-reloj" aria-label="Hora actual">{hora}</span>
          </div>
        </header>

        {sinConexion && (
          <div className="ps-alerta ps-alerta-error" role="alert">
            Sin conexión con el servidor. Reintentando automáticamente…
          </div>
        )}

        {children}
      </main>

      <BarraInferior items={itemsMovil} activo={activa} />
    </div>
  )
}
