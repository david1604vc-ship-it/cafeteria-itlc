// =====================================================================
//  pages/Cocina.jsx — Pantalla de la COCINA
// ---------------------------------------------------------------------
//  Muestra SOLO los pedidos que hay que preparar, en dos columnas:
//
//     NUEVOS (pendiente)          EN PREPARACIÓN (preparando)
//     [Empezar a preparar] ──►    [Marcar como listo] ──► sale de la pantalla
//                                                         y le aparece al cajero
//
//  - Se actualiza sola cada 5 segundos (useSondeo).
//  - Suena un aviso cuando llega un pedido nuevo (si se activó el sonido).
//  - El tiempo de espera cambia de color: verde < 10 min, ámbar < 20, rojo.
//  - En celular las columnas se vuelven pestañas.
//  - No muestra precios ni pagos: a la cocina no le hacen falta.
// =====================================================================

import { useRef, useState } from 'react'
import api from '../api/axios'
import PersonalLayout from '../components/PersonalLayout'
import Icono from '../components/Icono'
import { useSondeo, useAhora } from '../hooks/useSondeo'
import { haceCuanto, minutosDesde, horaCorta } from '../utils/formato'
import { activarAudio, sonarAviso } from '../utils/sonido'
import './Cocina.css'

const ICONO_COCINA = <><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><line x1="6" y1="17" x2="18" y2="17"/></>

// Color según los minutos de espera
const nivelEspera = (min) => (min >= 20 ? 'rojo' : min >= 10 ? 'ambar' : 'verde')

function TarjetaPedido({ pedido, ahora, esNuevo, ocupado, onAvanzar }) {
  const min = minutosDesde(pedido.creado_en, ahora)
  const enPreparacion = pedido.estado === 'preparando'
  const piezas = pedido.productos.reduce((a, p) => a + p.cantidad, 0)

  return (
    <article className={`co-tarjeta ${enPreparacion ? 'co-preparando' : 'co-nuevo'}${esNuevo ? ' co-recien' : ''}`}>
      <header className="co-tarjeta-cab">
        <div>
          <div className="co-folio">{pedido.folio}</div>
          <div className="co-cliente">
            {pedido.cliente}
            <span className={`ps-etiqueta ${pedido.origen === 'mostrador' ? 'ps-et-info' : 'ps-et-primario'}`}>
              {pedido.origen === 'mostrador' ? 'Mostrador' : 'App'}
            </span>
          </div>
        </div>
        <div className={`co-espera co-espera-${nivelEspera(min)}`} title={`Recibido a las ${horaCorta(pedido.creado_en)}`}>
          <span className="co-espera-min">{min}</span>
          <span className="co-espera-lbl">min</span>
        </div>
      </header>

      <ul className="co-productos">
        {pedido.productos.map(p => (
          <li key={p.id_producto}>
            <span className="co-cant">{p.cantidad}×</span>
            <span className="co-nombre">{p.nombre}</span>
          </li>
        ))}
      </ul>

      {pedido.nota && (
        <div className="co-nota">
          <strong>Nota:</strong> {pedido.nota}
        </div>
      )}

      <footer className="co-tarjeta-pie">
        <span className="co-meta">{piezas} {piezas === 1 ? 'pieza' : 'piezas'} · {haceCuanto(pedido.creado_en, ahora)}</span>
        <button
          type="button"
          className={`ps-btn ps-btn-grande ps-btn-bloque ${enPreparacion ? 'ps-btn-ok' : 'ps-btn-primario'}`}
          disabled={ocupado}
          onClick={() => onAvanzar(pedido, enPreparacion ? 'listo' : 'preparando')}
        >
          {ocupado ? 'Guardando…' : enPreparacion ? <><Icono nombre="check" tamano={18} grosor={2.5} /> Marcar como listo</> : 'Empezar a preparar'}
        </button>
      </footer>
    </article>
  )
}

function Columna({ titulo, pedidos, vacio, clase, ...props }) {
  return (
    <section className={`co-columna ${clase}`}>
      <h2 className="co-columna-titulo">
        {titulo} <span className="co-columna-num">{pedidos.length}</span>
      </h2>
      {pedidos.length === 0 ? (
        <div className="co-columna-vacia">{vacio}</div>
      ) : (
        <div className="co-lista">
          {pedidos.map(p => (
            <TarjetaPedido key={p.id_pedido} pedido={p} esNuevo={props.recientes.has(p.id_pedido)}
              ocupado={props.ocupados.has(p.id_pedido)} ahora={props.ahora} onAvanzar={props.onAvanzar} />
          ))}
        </div>
      )}
    </section>
  )
}

export default function Cocina() {
  const [pedidos, setPedidos] = useState([])
  const [ocupados, setOcupados] = useState(new Set())     // pedidos guardándose
  const [recientes, setRecientes] = useState(new Set())   // recién llegados (animación)
  const [sonido, setSonido] = useState(false)
  const [pestana, setPestana] = useState('nuevos')        // solo en celular
  const [aviso, setAviso] = useState(null)
  const conocidos = useRef(null)   // ids ya vistos, para detectar pedidos nuevos
  const ahora = useAhora(20000)

  const cargar = async () => {
    const { data } = await api.get('/pedidos/cocina')
    const ids = new Set(data.map(p => p.id_pedido))
    // ¿Llegó algo que no habíamos visto? (la primera carga no cuenta)
    if (conocidos.current) {
      const nuevos = data.filter(p => !conocidos.current.has(p.id_pedido)).map(p => p.id_pedido)
      if (nuevos.length > 0) {
        if (sonido) sonarAviso()
        setRecientes(new Set(nuevos))
        setTimeout(() => setRecientes(new Set()), 4000)
      }
    }
    conocidos.current = ids
    setPedidos(data)
  }

  const { cargando, error, actualizar } = useSondeo(cargar, 5000)

  const mostrarAviso = (texto, tipo = 'ok') => {
    setAviso({ texto, tipo })
    setTimeout(() => setAviso(null), 3000)
  }

  const avanzar = async (pedido, estado) => {
    setOcupados(s => new Set(s).add(pedido.id_pedido))
    try {
      await api.put(`/pedidos/${pedido.id_pedido}/estado`, { estado })
      mostrarAviso(estado === 'listo' ? `${pedido.folio} listo para entregar` : `Preparando ${pedido.folio}`)
      await actualizar()
    } catch (err) {
      mostrarAviso(err.response?.data?.mensaje || 'No se pudo actualizar el pedido', 'error')
      await actualizar()
    } finally {
      setOcupados(s => { const n = new Set(s); n.delete(pedido.id_pedido); return n })
    }
  }

  const alternarSonido = () => {
    if (!sonido && activarAudio()) { sonarAviso(); setSonido(true) } else setSonido(false)
  }

  const nuevos = pedidos.filter(p => p.estado === 'pendiente')
  const preparando = pedidos.filter(p => p.estado === 'preparando')
  const comunes = { recientes, ocupados, ahora, onAvanzar: avanzar }

  return (
    <PersonalLayout
      titulo="Cocina"
      subtitulo={cargando ? 'Cargando pedidos…' : `${nuevos.length} por empezar · ${preparando.length} en preparación`}
      rol="cocina"
      secciones={[{ clave: 'pedidos', texto: 'Pedidos', icono: ICONO_COCINA, badge: nuevos.length }]}
      activa="pedidos"
      sinConexion={error}
      acciones={
        <button type="button" className={`ps-btn ${sonido ? 'ps-btn-secundario' : 'ps-btn-primario'}`} onClick={alternarSonido}>
          <Icono nombre={sonido ? 'campana' : 'campanaOff'} tamano={18} />{sonido ? 'Sonido activado' : 'Activar sonido'}
        </button>
      }
    >
      {/* Pestañas: solo se ven en celular */}
      <div className="co-pestanas ps-pildoras">
        <button type="button" className={`ps-pildora${pestana === 'nuevos' ? ' activa' : ''}`} onClick={() => setPestana('nuevos')}>
          Nuevos <span className="ps-pildora-num">{nuevos.length}</span>
        </button>
        <button type="button" className={`ps-pildora${pestana === 'preparando' ? ' activa' : ''}`} onClick={() => setPestana('preparando')}>
          En preparación <span className="ps-pildora-num">{preparando.length}</span>
        </button>
      </div>

      {!cargando && pedidos.length === 0 ? (
        <div className="ps-tarjeta ps-vacio">
          <div className="ps-vacio-icono"><Icono nombre="chef" tamano={44} grosor={1.5} /></div>
          <div className="ps-vacio-titulo">No hay pedidos por preparar</div>
          <div>Los pedidos nuevos aparecerán aquí automáticamente.</div>
        </div>
      ) : (
        <div className={`co-tablero co-ver-${pestana}`}>
          <Columna titulo="Nuevos" clase="co-col-nuevos" pedidos={nuevos} vacio="Sin pedidos nuevos" {...comunes} />
          <Columna titulo="En preparación" clase="co-col-preparando" pedidos={preparando} vacio="Nada en preparación" {...comunes} />
        </div>
      )}

      {aviso && <div className={`ps-toast${aviso.tipo === 'error' ? ' ps-toast-error' : ''}`} role="status">{aviso.texto}</div>}
    </PersonalLayout>
  )
}
