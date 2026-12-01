import './BarraInferior.css'
import Icono from './Icono'

// Barra de navegación inferior para celular (≤ 640 px).
// En pantallas más grandes no se muestra (se usa el menú lateral).
//
// items: [{ clave, texto, onClick, badge?, iconoNombre? | icono? }]
//   iconoNombre: nombre de un ícono de components/Icono.jsx (recomendado)
//   icono:       trazos JSX para dentro de un <svg> (forma anterior)
export default function BarraInferior({ items, activo }) {
  return (
    <nav className="bi-barra" aria-label="Navegación principal">
      {items.map(it => {
        const esActivo = it.clave === activo
        return (
          <button
            key={it.clave}
            type="button"
            className={`bi-item${esActivo ? ' activo' : ''}`}
            onClick={esActivo ? undefined : it.onClick}
            aria-current={esActivo ? 'page' : undefined}
          >
            <span className="bi-icono-wrap">
              {it.iconoNombre
                ? <Icono nombre={it.iconoNombre} tamano={22} className="bi-icono" />
                : <svg className="bi-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{it.icono}</svg>}
              {it.badge > 0 && <span className="bi-badge">{it.badge > 99 ? '99+' : it.badge}</span>}
            </span>
            <span className="bi-texto">{it.texto}</span>
          </button>
        )
      })}
    </nav>
  )
}

// Barra fija con el total y el botón principal, encima de la barra inferior.
// Solo se ve en celular, donde el botón normal queda muy abajo.
export function BarraAccionMovil({ etiqueta = 'Total', total, textoBoton, onClick, deshabilitado }) {
  return (
    <div className="bi-accion">
      <div className="bi-accion-total">
        <span className="bi-accion-lbl">{etiqueta}</span>
        <span className="bi-accion-val">${Number(total).toFixed(2)}</span>
      </div>
      <button type="button" className="bi-accion-btn" onClick={onClick} disabled={deshabilitado}>
        {textoBoton}
      </button>
    </div>
  )
}
