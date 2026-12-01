// =====================================================================
//  pages/MisPedidos.jsx — Estado de los pedidos del cliente
// ---------------------------------------------------------------------
//  Muestra los pedidos del cliente (GET /api/pedidos/mis), separados en
//  "En curso" e "Historial". Los que están en curso muestran una línea
//  de progreso:  Recibido → En preparación → Listo
//  Se actualiza sola cada 8 segundos (useSondeo), así el cliente ve
//  cuándo la cocina marca su pedido como listo sin recargar.
// =====================================================================

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import ClienteLayout from '../components/ClienteLayout'
import ProductoImagen from '../components/ProductoImagen'
import Icono from '../components/Icono'
import { useSondeo } from '../hooks/useSondeo'
import { dinero, horaCorta, ETIQUETA_METODO } from '../utils/formato'
import './MisPedidos.css'

const PASOS = [
  { estado: 'pendiente',  texto: 'Recibido' },
  { estado: 'preparando', texto: 'En preparación' },
  { estado: 'listo',      texto: 'Listo' },
]
const EN_CURSO = ['pendiente', 'preparando', 'listo']

const MENSAJE = {
  pendiente:  'La cocina recibió tu pedido.',
  preparando: 'Estamos preparando tu pedido.',
  listo:      '¡Listo! Pasa a caja con tu folio.',
}

const fechaLarga = (f) => new Date(f).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })

function Progreso({ estado }) {
  const actual = PASOS.findIndex(p => p.estado === estado)
  return (
    <ol className="mp-progreso" aria-label={`Estado: ${PASOS[actual]?.texto}`}>
      {PASOS.map((p, i) => (
        <li key={p.estado} className={i < actual ? 'hecho' : i === actual ? 'actual' : ''}>
          <span className="mp-punto">{i < actual ? <Icono nombre="check" tamano={14} grosor={3} /> : i + 1}</span>
          <span className="mp-paso-texto">{p.texto}</span>
        </li>
      ))}
    </ol>
  )
}

function TarjetaPedido({ pedido }) {
  const enCurso = EN_CURSO.includes(pedido.estado)
  const piezas = pedido.productos.reduce((a, p) => a + p.cantidad, 0)
  return (
    <article className={`cl-tarjeta mp-pedido${pedido.estado === 'listo' ? ' mp-listo' : ''}`}>
      <header className="mp-cab">
        <div>
          <span className="mp-folio">{pedido.folio}</span>
          <span className="mp-fecha">{fechaLarga(pedido.creado_en)} · {horaCorta(pedido.creado_en)}</span>
        </div>
        {enCurso ? (
          <span className={`cl-etiqueta ${pedido.estado === 'listo' ? 'cl-et-ok' : 'cl-et-aviso'}`}>
            {PASOS.find(p => p.estado === pedido.estado)?.texto}
          </span>
        ) : (
          <span className={`cl-etiqueta ${pedido.estado === 'cancelado' ? 'cl-et-peligro' : 'cl-et-neutro'}`}>
            {pedido.estado === 'cancelado' ? 'Cancelado' : 'Entregado'}
          </span>
        )}
      </header>

      {enCurso && (
        <>
          <Progreso estado={pedido.estado} />
          <p className="mp-mensaje">{MENSAJE[pedido.estado]}</p>
        </>
      )}

      <ul className="mp-productos">
        {pedido.productos.map(p => (
          <li key={p.id_detalle}>
            <ProductoImagen producto={p} tamano={36} radio={9} />
            <span><b>{p.cantidad}×</b> {p.nombre}</span>
          </li>
        ))}
      </ul>

      <footer className="mp-pie">
        <span>{piezas} {piezas === 1 ? 'producto' : 'productos'} · {ETIQUETA_METODO[pedido.metodo_pago] || 'Efectivo'}
          {pedido.estado_pago === 'pagado' ? ' · Pagado' : enCurso ? ' · Pagas en caja' : ''}</span>
        <strong>{dinero(pedido.total)}</strong>
      </footer>
    </article>
  )
}

export default function MisPedidos() {
  const navigate = useNavigate()
  const [pedidos, setPedidos] = useState([])
  const { cargando, error } = useSondeo(async () => {
    const { data } = await api.get('/pedidos/mis')
    setPedidos(data)
  }, 8000)

  // Los listos primero: son los que el cliente tiene que ir a recoger
  const enCurso = pedidos.filter(p => EN_CURSO.includes(p.estado))
    .sort((a, b) => EN_CURSO.indexOf(b.estado) - EN_CURSO.indexOf(a.estado))
  const historial = pedidos.filter(p => !EN_CURSO.includes(p.estado))

  return (
    <ClienteLayout activo="pedidos">
      <div className="cl-encabezado">
        <div>
          <h1 className="cl-titulo">Mis pedidos</h1>
          <p className="cl-subtitulo">Se actualiza automáticamente</p>
        </div>
      </div>

      {error && <div className="cl-alerta cl-alerta-error" style={{ marginBottom: 16 }}>Sin conexión. Reintentando…</div>}

      {cargando ? (
        <div className="mp-lista">{[1, 2].map(i => <div key={i} className="cl-esqueleto" style={{ height: 220 }} />)}</div>
      ) : pedidos.length === 0 ? (
        <div className="cl-tarjeta cl-vacio">
          <div className="cl-vacio-icono"><Icono nombre="recibo" tamano={32} /></div>
          <h2>Aún no tienes pedidos</h2>
          <p>Cuando hagas uno, aquí verás cuándo está listo.</p>
          <button type="button" className="cl-btn cl-btn-primario" onClick={() => navigate('/menu')}>Hacer un pedido</button>
        </div>
      ) : (
        <>
          {enCurso.length > 0 && (
            <section className="mp-seccion">
              <h2>En curso</h2>
              <div className="mp-lista">{enCurso.map(p => <TarjetaPedido key={p.id_pedido} pedido={p} />)}</div>
            </section>
          )}
          {historial.length > 0 && (
            <section className="mp-seccion">
              <h2>Historial</h2>
              <div className="mp-lista">{historial.map(p => <TarjetaPedido key={p.id_pedido} pedido={p} />)}</div>
            </section>
          )}
        </>
      )}
    </ClienteLayout>
  )
}
