// =====================================================================
//  pages/Caja.jsx — Pantalla del CAJERO
// ---------------------------------------------------------------------
//  Tres secciones (menú lateral en computadora, barra inferior en celular):
//
//  1. PEDIDOS     Los pedidos en curso (de la app y del mostrador).
//                 - Cobrar:   registra el pago (efectivo calcula el cambio)
//                 - Entregar: solo si la cocina ya lo marcó "listo" y está pagado
//                 - Cancelar: si ya estaba cobrado avisa que hay que devolver
//
//  2. NUEVA VENTA Para clientes que llegan a la caja sin la app: el cajero
//                 arma el pedido, cobra y el pedido se va a la cocina.
//
//  3. CORTE       Resumen del día: cuánto se cobró por método, cuánto falta
//                 por cobrar, pedidos entregados/cancelados.
//
//  La lista de pedidos se actualiza sola cada 5 segundos.
// =====================================================================

import { useEffect, useMemo, useRef, useState } from 'react'
import api from '../api/axios'
import PersonalLayout from '../components/PersonalLayout'
import Icono from '../components/Icono'
import { iconoCategoria } from '../utils/catalogo'
import { BarraAccionMovil } from '../components/BarraInferior'
import { useSondeo, useAhora } from '../hooks/useSondeo'
import {
  dinero, horaCorta, haceCuanto,
  ETIQUETA_ESTADO, ETIQUETA_METODO, ETIQUETA_PAGO,
} from '../utils/formato'
import { construirTicket } from '../utils/ticketEscPos'
import { imprimirBytes } from '../utils/imprimirBluetooth'
import './Caja.css'

// ── Íconos de las secciones ───────────────────────────────────────────
const ICONOS = {
  pedidos: <><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></>,
  venta:   <><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></>,
  corte:   <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
}

const METODOS = [
  { clave: 'efectivo', texto: 'Efectivo', icono: 'dinero' },
  { clave: 'tarjeta',  texto: 'Tarjeta',  icono: 'tarjeta' },
  { clave: 'qr',       texto: 'QR / CoDi', icono: 'qr' },
]

// Color de la etiqueta según el estado del pedido / del pago
const CLASE_ESTADO = { pendiente: 'ps-et-aviso', preparando: 'ps-et-info', listo: 'ps-et-ok', entregado: 'ps-et-neutro', cancelado: 'ps-et-peligro' }
const CLASE_PAGO = { pendiente: 'ps-et-aviso', pagado: 'ps-et-ok', cancelado: 'ps-et-neutro', reembolso: 'ps-et-peligro' }

// "1 cobro" / "3 cobros"
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

// Billetes sugeridos para cobrar en efectivo: los primeros que alcanzan el total
const sugerenciasEfectivo = (total) =>
  [20, 50, 100, 200, 500, 1000].filter(b => b >= total).slice(0, 3)

// Imprime un ticket en la impresora térmica Bluetooth (si hay una)
const imprimirTicket = async ({ folio, total, metodo, nota, productos }) => {
  const ahora = new Date()
  const bytes = construirTicket({
    folio,
    fecha: ahora.toLocaleDateString('es-MX'),
    hora: ahora.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
    metodo: ETIQUETA_METODO[metodo] || metodo,
    nota,
    total,
    items: productos.map(p => ({ n: p.nombre, qty: p.cantidad, p: Number(p.precio) * p.cantidad })),
  })
  await imprimirBytes(bytes)
}

// =====================================================================
//  Selector de método de pago + efectivo recibido y cambio
//  (se usa al cobrar un pedido y en la venta de mostrador)
// =====================================================================
function FormaDePago({ total, metodo, setMetodo, recibido, setRecibido }) {
  const recibidoNum = parseFloat(recibido)
  const insuficiente = metodo === 'efectivo' && recibido !== '' && recibidoNum < total
  const cambio = metodo === 'efectivo' && recibido !== '' && !insuficiente ? recibidoNum - total : null

  return (
    <div className="cj-pago">
      <div className="cj-metodos" role="radiogroup" aria-label="Método de pago">
        {METODOS.map(m => (
          <button key={m.clave} type="button" role="radio" aria-checked={metodo === m.clave}
            className={`cj-metodo${metodo === m.clave ? ' activo' : ''}`} onClick={() => setMetodo(m.clave)}>
            <span className="cj-metodo-icono"><Icono nombre={m.icono} tamano={24} /></span>{m.texto}
          </button>
        ))}
      </div>

      {metodo === 'efectivo' && (
        <div className="cj-efectivo">
          <div className="ps-campo">
            <label htmlFor="cj-recibido">Efectivo recibido</label>
            <div className="cj-input-dinero">
              <span>$</span>
              <input id="cj-recibido" className="ps-input" type="number" inputMode="decimal" min="0" step="0.5"
                placeholder={total.toFixed(2)} value={recibido} onChange={e => setRecibido(e.target.value)} />
            </div>
          </div>
          <div className="cj-billetes">
            <button type="button" className="cj-billete" onClick={() => setRecibido(String(total))}>Exacto</button>
            {sugerenciasEfectivo(total).map(b => (
              <button key={b} type="button" className="cj-billete" onClick={() => setRecibido(String(b))}>${b}</button>
            ))}
          </div>
          {insuficiente && <div className="cj-cambio cj-cambio-error">Faltan {dinero(total - recibidoNum)}</div>}
          {cambio != null && <div className="cj-cambio">Cambio: <strong>{dinero(cambio)}</strong></div>}
        </div>
      )}
      {metodo === 'tarjeta' && <p className="cj-ayuda">Cobra {dinero(total)} en la terminal y confirma cuando se apruebe.</p>}
      {metodo === 'qr' && <p className="cj-ayuda">Muestra el QR de CoDi por {dinero(total)} y confirma cuando llegue el pago.</p>}
    </div>
  )
}

const efectivoInsuficiente = (metodo, recibido, total) =>
  metodo === 'efectivo' && recibido !== '' && parseFloat(recibido) < total

// =====================================================================
//  Ventana para cobrar un pedido
// =====================================================================
function ModalCobro({ pedido, onCerrar, onCobrado }) {
  const total = Number(pedido.total)
  const [metodo, setMetodo] = useState(pedido.metodo_pago || 'efectivo')
  const [recibido, setRecibido] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const cobrar = async () => {
    setGuardando(true)
    setError('')
    try {
      const { data } = await api.put(`/pedidos/${pedido.id_pedido}/cobrar`, {
        metodo,
        monto_recibido: metodo === 'efectivo' && recibido !== '' ? Number(recibido) : undefined,
      })
      onCobrado(data)
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudo registrar el pago')
      setGuardando(false)
    }
  }

  return (
    <div className="ps-modal-fondo" onClick={onCerrar}>
      <div className="ps-modal" role="dialog" aria-modal="true" aria-labelledby="cj-cobro-titulo" onClick={e => e.stopPropagation()}>
        <h2 id="cj-cobro-titulo" className="ps-modal-titulo">Cobrar {pedido.folio}</h2>
        <p className="ps-modal-sub">{pedido.cliente}</p>
        <div className="cj-total-grande">{dinero(total)}</div>
        <FormaDePago total={total} metodo={metodo} setMetodo={setMetodo} recibido={recibido} setRecibido={setRecibido} />
        {error && <div className="ps-alerta ps-alerta-error" style={{ marginTop: 14 }}>{error}</div>}
        <div className="ps-modal-acciones">
          <button type="button" className="ps-btn ps-btn-secundario" onClick={onCerrar}>Cancelar</button>
          <button type="button" className="ps-btn ps-btn-ok" disabled={guardando || efectivoInsuficiente(metodo, recibido, total)} onClick={cobrar}>
            {guardando ? 'Guardando…' : `Cobrar ${dinero(total)}`}
          </button>
        </div>
      </div>
    </div>
  )
}

// =====================================================================
//  Sección 1: PEDIDOS
// =====================================================================
const FILTROS = [
  { clave: 'activos',   texto: 'En curso' },
  { clave: 'cobrar',    texto: 'Por cobrar' },
  { clave: 'entregar',  texto: 'Listos para entregar' },
  { clave: 'hoy',       texto: 'Todos los de hoy' },
]

function FilaPedido({ pedido, ahora, abierto, onAlternar, onCobrar, onEstado, onImprimir }) {
  const activo = ['pendiente', 'preparando', 'listo'].includes(pedido.estado)
  const pagado = pedido.estado_pago === 'pagado'
  const puedeCobrar = activo && pedido.estado_pago !== 'pagado'
  const puedeEntregar = pedido.estado === 'listo' && pagado

  return (
    <article className={`cj-pedido ps-tarjeta${pedido.estado === 'listo' ? ' cj-pedido-listo' : ''}`}>
      <button type="button" className="cj-pedido-cab" onClick={onAlternar} aria-expanded={abierto}>
        <div className="cj-pedido-folio">{pedido.folio}</div>
        <div className="cj-pedido-cliente">
          <div className="cj-pedido-nombre">{pedido.cliente}</div>
          <div className="cj-pedido-meta">
            {pedido.origen === 'mostrador' ? 'Mostrador' : 'App'} · {horaCorta(pedido.creado_en)} · {haceCuanto(pedido.creado_en, ahora)}
          </div>
        </div>
        <div className="cj-pedido-etiquetas">
          <span className={`ps-etiqueta ${CLASE_ESTADO[pedido.estado]}`}>{ETIQUETA_ESTADO[pedido.estado]}</span>
          <span className={`ps-etiqueta ${CLASE_PAGO[pedido.estado_pago] || 'ps-et-neutro'}`}>
            {ETIQUETA_PAGO[pedido.estado_pago] || 'Sin pago'}{pagado && pedido.metodo_pago ? ` · ${ETIQUETA_METODO[pedido.metodo_pago]}` : ''}
          </span>
        </div>
        <div className="cj-pedido-total">{dinero(pedido.total)}</div>
      </button>

      {abierto && (
        <div className="cj-pedido-detalle">
          <ul className="cj-items">
            {pedido.productos.map(p => (
              <li key={p.id_detalle}>
                <span>{p.cantidad}× {p.nombre}</span>
                <span>{dinero(p.subtotal)}</span>
              </li>
            ))}
          </ul>
          {pedido.nota && <div className="cj-nota"><strong>Nota:</strong> {pedido.nota}</div>}
          {pedido.telefono && <div className="cj-pedido-meta">Tel. {pedido.telefono}</div>}
        </div>
      )}

      {(activo || pagado) && (
        <div className="cj-pedido-acciones">
          {puedeCobrar && <button type="button" className="ps-btn ps-btn-primario" onClick={() => onCobrar(pedido)}>Cobrar</button>}
          {pedido.estado === 'listo' && (
            <button type="button" className="ps-btn ps-btn-ok" disabled={!puedeEntregar} title={puedeEntregar ? '' : 'Cobra el pedido primero'}
              onClick={() => onEstado(pedido, 'entregado')}>
              Entregar
            </button>
          )}
          {pagado && <button type="button" className="ps-btn ps-btn-secundario" onClick={() => onImprimir(pedido)}>Imprimir ticket</button>}
          {activo && <button type="button" className="ps-btn ps-btn-peligro" onClick={() => onEstado(pedido, 'cancelado')}>Cancelar</button>}
          {!activo && pedido.estado_pago === 'reembolso' && <span className="ps-etiqueta ps-et-peligro">Devolver {dinero(pedido.total)} al cliente</span>}
        </div>
      )}
    </article>
  )
}

function VistaPedidos({ avisar, alCambiarConteo }) {
  const [filtro, setFiltro] = useState('activos')
  const [pedidos, setPedidos] = useState([])
  const [abiertos, setAbiertos] = useState(new Set())
  const [cobrando, setCobrando] = useState(null)
  const ahora = useAhora(30000)

  const cargar = async () => {
    const { data } = await api.get('/pedidos/caja', { params: { vista: filtro === 'hoy' ? 'hoy' : 'activos' } })
    setPedidos(data)
    if (filtro !== 'hoy') alCambiarConteo(data.filter(p => p.estado === 'listo').length)
  }
  const { cargando, error, actualizar } = useSondeo(cargar, 5000)

  // Al cambiar de filtro se vuelve a pedir la lista (activos u hoy)
  useEffect(() => { actualizar() }, [filtro, actualizar])

  const visibles = useMemo(() => {
    if (filtro === 'cobrar') return pedidos.filter(p => p.estado_pago !== 'pagado')
    if (filtro === 'entregar') return pedidos.filter(p => p.estado === 'listo')
    return pedidos
  }, [pedidos, filtro])

  const conteo = (f) => f === 'cobrar' ? pedidos.filter(p => p.estado_pago !== 'pagado').length
    : f === 'entregar' ? pedidos.filter(p => p.estado === 'listo').length : null

  const cambiarEstado = async (pedido, estado) => {
    if (estado === 'cancelado' && !window.confirm(`¿Cancelar el pedido ${pedido.folio}?`)) return
    try {
      const { data } = await api.put(`/pedidos/${pedido.id_pedido}/estado`, { estado })
      avisar(estado === 'entregado' ? `${pedido.folio} entregado` : data.mensaje)
    } catch (err) {
      avisar(err.response?.data?.mensaje || 'No se pudo actualizar', 'error')
    }
    actualizar()
  }

  const imprimir = async (pedido) => {
    try {
      await imprimirTicket({ ...pedido, metodo: pedido.metodo_pago, productos: pedido.productos.map(p => ({ ...p, precio: p.precio_unitario })) })
      avisar('Ticket enviado a la impresora')
    } catch (err) {
      avisar(err.message || 'No se pudo imprimir', 'error')
    }
  }

  const alternar = (id) => setAbiertos(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  return (
    <>
      {error && <div className="ps-alerta ps-alerta-error">Sin conexión con el servidor. Reintentando…</div>}
      <div className="ps-pildoras cj-filtros">
        {FILTROS.map(f => (
          <button key={f.clave} type="button" className={`ps-pildora${filtro === f.clave ? ' activa' : ''}`} onClick={() => setFiltro(f.clave)}>
            {f.texto}{conteo(f.clave) != null && <span className="ps-pildora-num">{conteo(f.clave)}</span>}
          </button>
        ))}
      </div>

      {!cargando && visibles.length === 0 ? (
        <div className="ps-tarjeta ps-vacio">
          <div className="ps-vacio-icono"><Icono nombre="recibo" tamano={44} grosor={1.5} /></div>
          <div className="ps-vacio-titulo">{filtro === 'hoy' ? 'Aún no hay pedidos hoy' : 'No hay pedidos aquí'}</div>
          <div>Los pedidos de la app y del mostrador aparecen automáticamente.</div>
        </div>
      ) : (
        <div className="cj-lista">
          {visibles.map(p => (
            <FilaPedido key={p.id_pedido} pedido={p} ahora={ahora} abierto={abiertos.has(p.id_pedido)}
              onAlternar={() => alternar(p.id_pedido)} onCobrar={setCobrando} onEstado={cambiarEstado} onImprimir={imprimir} />
          ))}
        </div>
      )}

      {cobrando && (
        <ModalCobro
          pedido={cobrando}
          onCerrar={() => setCobrando(null)}
          onCobrado={(r) => {
            avisar(r.cambio > 0 ? `Cobrado. Cambio: ${dinero(r.cambio)}` : 'Pago registrado')
            setCobrando(null)
            actualizar()
          }}
        />
      )}
    </>
  )
}

// =====================================================================
//  Sección 2: NUEVA VENTA (mostrador)
// =====================================================================
function VistaNuevaVenta({ avisar }) {
  const [categorias, setCategorias] = useState([])
  const [productos, setProductos] = useState([])
  const [categoria, setCategoria] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [carrito, setCarrito] = useState([])      // [{ id_producto, nombre, precio, cantidad }]
  const [nombre, setNombre] = useState('')
  const [nota, setNota] = useState('')
  const [metodo, setMetodo] = useState('efectivo')
  const [recibido, setRecibido] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [resultado, setResultado] = useState(null) // venta terminada
  const ticketRef = useRef(null)

  // El catálogo se carga una vez (y se refresca cada minuto por si cambia)
  const { cargando, error: sinConexion } = useSondeo(async () => {
    const [c, p] = await Promise.all([api.get('/menu/categorias'), api.get('/menu/productos')])
    setCategorias(c.data)
    setProductos(p.data)
  }, 60000)

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return productos.filter(p =>
      (q ? p.nombre.toLowerCase().includes(q) : categoria == null || p.id_categoria === categoria))
  }, [productos, categoria, busqueda])

  const total = carrito.reduce((a, it) => a + it.precio * it.cantidad, 0)
  const piezas = carrito.reduce((a, it) => a + it.cantidad, 0)

  const agregar = (p) => setCarrito(c => {
    const existe = c.find(it => it.id_producto === p.id_producto)
    if (existe) return c.map(it => it.id_producto === p.id_producto ? { ...it, cantidad: it.cantidad + 1 } : it)
    return [...c, { id_producto: p.id_producto, nombre: p.nombre, precio: Number(p.precio), cantidad: 1 }]
  })
  const cambiar = (id, delta) => setCarrito(c =>
    c.map(it => it.id_producto === id ? { ...it, cantidad: it.cantidad + delta } : it).filter(it => it.cantidad > 0))

  const reiniciar = () => {
    setCarrito([]); setNombre(''); setNota(''); setMetodo('efectivo'); setRecibido(''); setError(''); setResultado(null)
  }

  const registrar = async () => {
    setGuardando(true)
    setError('')
    try {
      const { data } = await api.post('/pedidos/mostrador', {
        productos: carrito.map(it => ({ id_producto: it.id_producto, cantidad: it.cantidad })),
        nombre_cliente: nombre.trim() || undefined,
        nota: nota.trim() || undefined,
        metodo_pago: metodo,
        cobrar_ahora: true,
        monto_recibido: metodo === 'efectivo' && recibido !== '' ? Number(recibido) : undefined,
      })
      setResultado({ ...data, metodo, nota, productos: carrito.map(it => ({ ...it })) })
      avisar(`Venta ${data.folio} enviada a cocina`)
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudo registrar la venta')
    } finally {
      setGuardando(false)
    }
  }

  // ── Venta terminada ──
  if (resultado) {
    return (
      <div className="ps-tarjeta cj-exito">
        <div className="cj-exito-icono"><Icono nombre="check" tamano={32} grosor={2.5} /></div>
        <h2>Venta registrada</h2>
        <p>El pedido ya está en la pantalla de cocina.</p>
        <div className="cj-exito-folio">{resultado.folio}</div>
        <div className="cj-exito-datos">
          <div><span>Total</span><strong>{dinero(resultado.total)}</strong></div>
          <div><span>Pago</span><strong>{ETIQUETA_METODO[resultado.metodo]}</strong></div>
          {resultado.cambio > 0 && <div className="cj-exito-cambio"><span>Cambio</span><strong>{dinero(resultado.cambio)}</strong></div>}
        </div>
        <div className="cj-exito-acciones">
          <button type="button" className="ps-btn ps-btn-secundario ps-btn-grande" onClick={async () => {
            try { await imprimirTicket(resultado); avisar('Ticket enviado a la impresora') } catch (e) { avisar(e.message || 'No se pudo imprimir', 'error') }
          }}>Imprimir ticket</button>
          <button type="button" className="ps-btn ps-btn-primario ps-btn-grande" onClick={reiniciar}>Nueva venta</button>
        </div>
      </div>
    )
  }

  return (
    <div className={`cj-venta${carrito.length > 0 ? ' con-barra' : ''}`}>
      {/* ── Catálogo ── */}
      <section className="cj-catalogo">
        {sinConexion && <div className="ps-alerta ps-alerta-error">No se pudo cargar el menú. Reintentando…</div>}
        <input className="ps-input cj-buscar" type="search" placeholder="Buscar producto…" value={busqueda}
          onChange={e => setBusqueda(e.target.value)} aria-label="Buscar producto" />
        <div className="ps-pildoras cj-categorias">
          <button type="button" className={`ps-pildora${categoria == null ? ' activa' : ''}`} onClick={() => setCategoria(null)}>Todo</button>
          {categorias.map(c => (
            <button key={c.id_categoria} type="button" className={`ps-pildora${categoria === c.id_categoria ? ' activa' : ''}`}
              onClick={() => { setCategoria(c.id_categoria); setBusqueda('') }}>
              <Icono nombre={iconoCategoria(c.nombre)} tamano={16} /> {c.nombre}
            </button>
          ))}
        </div>
        {cargando ? <div className="ps-vacio">Cargando menú…</div> : (
          <div className="cj-productos">
            {visibles.map(p => {
              const enCarrito = carrito.find(it => it.id_producto === p.id_producto)
              return (
                <button key={p.id_producto} type="button" className={`cj-producto${enCarrito ? ' en-carrito' : ''}`} onClick={() => agregar(p)}>
                  {enCarrito && <span className="cj-producto-cant">{enCarrito.cantidad}</span>}
                  <span className="cj-producto-nombre">{p.nombre}</span>
                  <span className="cj-producto-unidad">{p.unidad}</span>
                  <span className="cj-producto-precio">{dinero(p.precio)}</span>
                </button>
              )
            })}
            {visibles.length === 0 && <div className="ps-vacio">Sin resultados</div>}
          </div>
        )}
      </section>

      {/* ── Ticket de la venta ── */}
      <aside className="cj-ticket ps-tarjeta" ref={ticketRef}>
        <h2 className="cj-ticket-titulo">Venta actual {piezas > 0 && <span className="ps-etiqueta ps-et-primario">{piezas} {piezas === 1 ? 'pieza' : 'piezas'}</span>}</h2>

        {carrito.length === 0 ? (
          <p className="cj-ticket-vacio">Toca un producto para agregarlo.</p>
        ) : (
          <ul className="cj-ticket-items">
            {carrito.map(it => (
              <li key={it.id_producto}>
                <div className="cj-ticket-nombre">{it.nombre}<span>{dinero(it.precio)} c/u</span></div>
                <div className="cj-ticket-cant">
                  <button type="button" onClick={() => cambiar(it.id_producto, -1)} aria-label={`Quitar uno de ${it.nombre}`}>−</button>
                  <span>{it.cantidad}</span>
                  <button type="button" onClick={() => cambiar(it.id_producto, 1)} aria-label={`Agregar uno de ${it.nombre}`}>+</button>
                </div>
                <div className="cj-ticket-sub">{dinero(it.precio * it.cantidad)}</div>
              </li>
            ))}
          </ul>
        )}

        <div className="cj-ticket-campos">
          <div className="ps-campo">
            <label htmlFor="cj-nombre">Nombre del cliente (para llamarlo)</label>
            <input id="cj-nombre" className="ps-input" maxLength={100} placeholder="Ej. Luis" value={nombre} onChange={e => setNombre(e.target.value)} />
          </div>
          <div className="ps-campo">
            <label htmlFor="cj-nota">Nota para cocina (opcional)</label>
            <input id="cj-nota" className="ps-input" maxLength={255} placeholder="Ej. sin cebolla" value={nota} onChange={e => setNota(e.target.value)} />
          </div>
        </div>

        <div className="cj-ticket-total"><span>Total</span><strong>{dinero(total)}</strong></div>

        {carrito.length > 0 && (
          <FormaDePago total={total} metodo={metodo} setMetodo={setMetodo} recibido={recibido} setRecibido={setRecibido} />
        )}

        {error && <div className="ps-alerta ps-alerta-error" style={{ marginTop: 12 }}>{error}</div>}

        <div className="cj-ticket-acciones">
          <button type="button" className="ps-btn ps-btn-ok ps-btn-grande ps-btn-bloque"
            disabled={carrito.length === 0 || guardando || efectivoInsuficiente(metodo, recibido, total)} onClick={registrar}>
            {guardando ? 'Registrando…' : `Cobrar ${dinero(total)} y enviar a cocina`}
          </button>
          {carrito.length > 0 && <button type="button" className="ps-btn ps-btn-secundario ps-btn-bloque" onClick={reiniciar}>Vaciar</button>}
        </div>
      </aside>

      {/* Celular: el ticket queda debajo del catálogo; esta barra lleva a él */}
      {carrito.length > 0 && (
        <BarraAccionMovil
          etiqueta={`${piezas} ${piezas === 1 ? 'pieza' : 'piezas'}`}
          total={total}
          textoBoton="Ver venta y cobrar"
          onClick={() => ticketRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        />
      )}
    </div>
  )
}

// =====================================================================
//  Sección 3: CORTE DEL DÍA
// =====================================================================
function VistaCorte() {
  const [corte, setCorte] = useState(null)
  const { cargando, error, actualizar } = useSondeo(async () => {
    const { data } = await api.get('/pedidos/caja/corte')
    setCorte(data)
  }, 30000)

  if (cargando && !corte) return <div className="ps-vacio">Cargando…</div>
  if (!corte) return <div className="ps-alerta ps-alerta-error">No se pudo cargar el corte.</div>

  const { cobrado, por_cobrar, pedidos_hoy } = corte
  return (
    <>
      {error && <div className="ps-alerta ps-alerta-error">Sin conexión. Mostrando el último dato.</div>}
      <div className="cj-corte-principal ps-tarjeta">
        <div>
          <div className="cj-corte-lbl">Total cobrado hoy</div>
          <div className="cj-corte-total">{dinero(cobrado.total)}</div>
          <div className="cj-corte-fecha">{new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </div>
        <button type="button" className="ps-btn ps-btn-secundario" onClick={actualizar}>Actualizar</button>
      </div>

      <div className="cj-corte-grid">
        {METODOS.map(m => (
          <div key={m.clave} className="ps-tarjeta cj-corte-card">
            <div className="cj-corte-card-cab"><Icono nombre={m.icono} tamano={18} />{m.texto}</div>
            <div className="cj-corte-card-val">{dinero(cobrado.por_metodo[m.clave]?.total)}</div>
            <div className="cj-corte-card-sub">{plural(cobrado.por_metodo[m.clave]?.pedidos || 0, 'cobro', 'cobros')}</div>
          </div>
        ))}
        <div className="ps-tarjeta cj-corte-card cj-corte-pendiente">
          <div className="cj-corte-card-cab"><Icono nombre="reloj_arena" tamano={18} />Por cobrar</div>
          <div className="cj-corte-card-val">{dinero(por_cobrar.total)}</div>
          <div className="cj-corte-card-sub">{plural(por_cobrar.pedidos, 'pedido sin pagar', 'pedidos sin pagar')}</div>
        </div>
      </div>

      <div className="ps-tarjeta cj-corte-resumen">
        <h2>Pedidos de hoy</h2>
        <dl>
          <div><dt>Total</dt><dd>{pedidos_hoy.total}</dd></div>
          <div><dt>Entregados</dt><dd>{pedidos_hoy.entregados}</dd></div>
          <div><dt>Cancelados</dt><dd>{pedidos_hoy.cancelados}</dd></div>
          <div><dt>Desde la app</dt><dd>{pedidos_hoy.desde_app}</dd></div>
          <div><dt>En mostrador</dt><dd>{pedidos_hoy.en_mostrador}</dd></div>
        </dl>
      </div>
    </>
  )
}

// =====================================================================
//  Página
// =====================================================================
const TITULOS = {
  pedidos: ['Caja', 'Cobra y entrega los pedidos'],
  venta:   ['Nueva venta', 'Para clientes en el mostrador'],
  corte:   ['Corte del día', 'Resumen de lo cobrado hoy'],
}

export default function Caja() {
  const [seccion, setSeccion] = useState('pedidos')
  const [listos, setListos] = useState(0)
  const [aviso, setAviso] = useState(null)

  const avisar = (texto, tipo = 'ok') => {
    setAviso({ texto, tipo })
    setTimeout(() => setAviso(null), 3500)
  }

  return (
    <PersonalLayout
      titulo={TITULOS[seccion][0]}
      subtitulo={TITULOS[seccion][1]}
      rol="cajero"
      secciones={[
        { clave: 'pedidos', texto: 'Pedidos', icono: ICONOS.pedidos, badge: listos },
        { clave: 'venta', texto: 'Nueva venta', icono: ICONOS.venta },
        { clave: 'corte', texto: 'Corte', icono: ICONOS.corte },
      ]}
      activa={seccion}
      onCambiarSeccion={setSeccion}
    >
      {seccion === 'pedidos' && <VistaPedidos avisar={avisar} alCambiarConteo={setListos} />}
      {seccion === 'venta' && <VistaNuevaVenta avisar={avisar} />}
      {seccion === 'corte' && <VistaCorte />}

      {aviso && <div className={`ps-toast${aviso.tipo === 'error' ? ' ps-toast-error' : ''}`} role="status">{aviso.texto}</div>}
    </PersonalLayout>
  )
}
