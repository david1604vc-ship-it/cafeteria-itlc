import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Pedido.css'
import ClienteSidebar from '../components/ClienteSidebar'
import { useCart } from '../context/CartContext'
import { construirTicket } from '../utils/ticketEscPos'
import { imprimirBytes } from '../utils/imprimirBluetooth'


function Pedido() {
  const navigate = useNavigate()
  const { carrito, cambiarCantidad, eliminarItem, vaciar } = useCart()
  const [ticketOpen, setTicketOpen] = useState(true)
  const [nota, setNota] = useState('')
  const [imprimiendo, setImprimiendo] = useState(false)

  const total = carrito.reduce((a, b) => a + b.p * b.qty, 0)

  const now = new Date()
  const fecha = now.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const hora = now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
  // Folio provisional (el real lo genera el backend al confirmar)
  const [folio] = useState(() => '#' + String(Math.floor(1000 + Math.random() * 9000)))

  const continuarPago = () => {
    navigate('/pago', { state: { nota } })
  }

  const imprimir = async () => {
    if (carrito.length === 0 || imprimiendo) return
    setImprimiendo(true)
    try {
      const bytes = construirTicket({ folio, fecha, hora, nota, total, items: carrito })
      await imprimirBytes(bytes)
      alert('✅ Ticket enviado a la impresora')
    } catch (err) {
      alert('⚠️ ' + err.message)
    } finally {
      setImprimiendo(false)
    }
  }

  return (
    <div className="pd-layout">
      <ClienteSidebar variante="pd" activo="pedidos" />
      <div className="pd-main">

        <div className="pd-header">
          <div>
            <div className="pd-title">Mi pedido</div>
            <div className="pd-sub">Revisa y confirma los productos</div>
          </div>
          <button className="pd-seguir-btn" onClick={() => navigate('/menu')}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            Seguir comprando
          </button>
        </div>

        <div className="pd-two-col">

          {/* IZQUIERDA — PRODUCTOS */}
          <div className="pd-left">
            <div className="pd-card">
              <div className="pd-card-header">
                <span className="pd-card-title">Productos seleccionados</span>
                {carrito.length > 0 && (
                  <span className="pd-vaciar" onClick={vaciar}>Vaciar todo</span>
                )}
              </div>

              {carrito.length === 0 ? (
                <div className="pd-empty">
                  <div className="pd-empty-icon">🛒</div>
                  <div className="pd-empty-t">Tu pedido está vacío</div>
                  <div className="pd-empty-s">Agrega productos desde el menú</div>
                  <button className="pd-menu-btn" onClick={() => navigate('/menu')}>Ir al menú</button>
                </div>
              ) : (
                carrito.map(it => (
                  <div key={it.id_producto} className="pd-prod-item">
                    <div className="pd-prod-img">{it.i}</div>
                    <div className="pd-prod-info">
                      <div className="pd-prod-name">{it.n}</div>
                      <div className="pd-prod-unit">{it.u}</div>
                    </div>
                    <div className="pd-qty-wrap">
                      <button className="pd-qb pd-minus" onClick={() => cambiarCantidad(it.id_producto, -1)}>−</button>
                      <span className="pd-qn">{it.qty}</span>
                      <button className="pd-qb" onClick={() => cambiarCantidad(it.id_producto, 1)}>+</button>
                    </div>
                    <span className="pd-prod-price">${(it.p * it.qty).toFixed(2)}</span>
                    <button className="pd-del" onClick={() => eliminarItem(it.id_producto)}>✕</button>
                  </div>
                ))
              )}

              <div className="pd-nota-wrap">
                <div className="pd-nota-lbl">Nota para cocina (opcional)</div>
                <textarea
                  className="pd-nota-input"
                  rows="2"
                  placeholder="Ej: Sin cebolla, extra salsa..."
                  value={nota}
                  onChange={e => setNota(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* DERECHA — TICKET */}
          <div className="pd-right">
            <div className="pd-ticket-toggle" onClick={() => setTicketOpen(!ticketOpen)}>
              <div className="pd-toggle-left">
                <span className="pd-toggle-icon">🧾</span>
                <span className="pd-toggle-label">Ver resumen</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="pd-toggle-total">${total.toFixed(2)}</span>
                <svg
                  className={`pd-toggle-arrow ${ticketOpen ? 'open' : ''}`}
                  width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                >
                  <polyline points="18 15 12 9 6 15"/>
                </svg>
              </div>
            </div>

            <div className={`pd-ticket-paper ${ticketOpen ? '' : 'collapsed'}`}>
              <div className="pd-ticket-inner">
                <div className="pd-t-brand">CAFETERÍA 2 ITLC</div>
                <div className="pd-t-info">
                  <div className="pd-t-info-row">Folio: <span>{folio}</span></div>
                  <div className="pd-t-info-row">Fecha: <span>{fecha}</span></div>
                  <div className="pd-t-info-row">Hora: <span>{hora}</span></div>
                </div>
                <hr className="pd-t-dash"/>
                <div className="pd-t-cols">
                  <span>Producto</span>
                  <span style={{ textAlign: 'center' }}>Cant.</span>
                  <span style={{ textAlign: 'right' }}>Precio</span>
                </div>
                {carrito.map(it => (
                  <div key={it.id_producto} className="pd-t-row">
                    <span className="pd-t-rname">{it.n}</span>
                    <span className="pd-t-rqty">{it.qty}</span>
                    <span className="pd-t-rprice">${(it.p * it.qty).toFixed(2)}</span>
                  </div>
                ))}
                <hr className="pd-t-dash"/>
                <div className="pd-t-total-row">
                  <span className="pd-t-total-lbl">Total:</span>
                  <span className="pd-t-total-val">${total.toFixed(2)}</span>
                </div>
              </div>
              <div className="pd-ticket-bottom"></div>
            </div>

            <button
              className="pd-imprimir-btn"
              disabled={carrito.length === 0 || imprimiendo}
              onClick={imprimir}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              {imprimiendo ? 'IMPRIMIENDO...' : 'IMPRIMIR TICKET'}
            </button>
            <button
              className="pd-pagar-btn"
              disabled={carrito.length === 0}
              onClick={continuarPago}
            >
              PAGAR
            </button>
            <div className="pd-secure">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Tu pago es seguro y encriptado
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Pedido
