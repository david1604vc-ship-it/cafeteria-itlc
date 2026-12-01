// =====================================================================
//  pages/Pago.jsx — Confirmar el pedido y elegir cómo se pagará
// ---------------------------------------------------------------------
//  El cliente elige método (efectivo, tarjeta o QR) y confirma.
//  Al confirmar se hace POST /api/pedidos: el pedido aparece en la
//  pantalla de cocina y en la de caja. El cobro lo hace el cajero cuando
//  el cliente recoge (la app NO cobra en línea).
// =====================================================================

import { useState, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import api from '../api/axios'
import ClienteLayout from '../components/ClienteLayout'
import ProductoImagen from '../components/ProductoImagen'
import Icono from '../components/Icono'
import { BarraAccionMovil } from '../components/BarraInferior'
import { useCart } from '../context/CartContext'
import { dinero } from '../utils/formato'
import './Pago.css'

const METODOS = [
  { clave: 'efectivo', icono: 'dinero',  titulo: 'Efectivo',                 desc: 'Pagas en caja al recoger tu pedido' },
  { clave: 'tarjeta',  icono: 'tarjeta', titulo: 'Tarjeta de débito o crédito', desc: 'Con la terminal de la caja' },
  { clave: 'qr',       icono: 'qr',      titulo: 'Código QR / CoDi',          desc: 'Desde la app de tu banco, en caja' },
]

export default function Pago() {
  const navigate = useNavigate()
  const location = useLocation()
  const { carrito, totalItems, totalPrecio, vaciar, setUltimoPedido } = useCart()
  const nota = location.state?.nota || ''

  const [metodo, setMetodo] = useState('efectivo')
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const errorRef = useRef(null)

  const confirmar = async () => {
    if (carrito.length === 0 || procesando) return
    setProcesando(true)
    setError('')
    try {
      const res = await api.post('/pedidos', {
        productos: carrito.map(it => ({ id_producto: it.id_producto, cantidad: it.qty })),
        nota,
        metodo_pago: metodo,
      })
      // Datos para la pantalla de confirmación y el ticket
      setUltimoPedido({
        folio: res.data.folio,
        total: res.data.total,
        id_pedido: res.data.id_pedido,
        metodo,
        nota,
        items: carrito.map(it => ({ n: it.n, qty: it.qty, p: it.p * it.qty })),
        fecha: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        hora: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      })
      vaciar()
      navigate('/pago-exitoso', { replace: true })
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudo enviar tu pedido. Inténtalo de nuevo.')
      setProcesando(false)
      // En celular el mensaje puede quedar fuera de la vista
      setTimeout(() => errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
    }
  }

  if (carrito.length === 0) {
    return (
      <ClienteLayout activo="carrito">
        <div className="cl-tarjeta cl-vacio pg-vacio">
          <div className="cl-vacio-icono"><Icono nombre="recibo" tamano={32} /></div>
          <h2>No hay nada que pagar</h2>
          <p>Tu carrito está vacío. Agrega productos desde el menú.</p>
          <button type="button" className="cl-btn cl-btn-primario" onClick={() => navigate('/menu')}>Ir al menú</button>
        </div>
      </ClienteLayout>
    )
  }

  const textoBoton = procesando ? 'Enviando pedido…' : `Confirmar pedido · ${dinero(totalPrecio)}`

  return (
    <ClienteLayout activo="carrito" conBarraAccion>
      <div className="cl-encabezado">
        <div>
          <h1 className="cl-titulo">Confirmar pedido</h1>
          <p className="cl-subtitulo">Elige cómo vas a pagar en caja</p>
        </div>
        <Link to="/pedido" className="cl-btn cl-btn-secundario"><Icono nombre="flechaIzq" tamano={18} /> Volver al carrito</Link>
      </div>

      <div className="pg-columnas">
        <section>
          <div className="pg-metodos" role="radiogroup" aria-label="Método de pago">
            {METODOS.map(m => (
              <button key={m.clave} type="button" role="radio" aria-checked={metodo === m.clave}
                className={`pg-metodo${metodo === m.clave ? ' activo' : ''}`} onClick={() => setMetodo(m.clave)}>
                <span className="pg-metodo-icono"><Icono nombre={m.icono} tamano={24} /></span>
                <span className="pg-metodo-texto">
                  <strong>{m.titulo}</strong>
                  <small>{m.desc}</small>
                </span>
                <span className="pg-radio" aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="pg-como">
            <h2>¿Qué sigue?</h2>
            <ol>
              <li><strong>Tu pedido llega a cocina</strong> en cuanto lo confirmes.</li>
              <li><strong>Sigue su estado</strong> en “Mis pedidos”: recibido, en preparación y listo.</li>
              <li><strong>Pasa a caja con tu folio</strong>, paga y recoge.</li>
            </ol>
          </div>

          {error && <div ref={errorRef} className="cl-alerta cl-alerta-error" role="alert">{error}</div>}
        </section>

        <aside className="cl-tarjeta pg-resumen">
          <h2>Tu pedido</h2>
          <ul>
            {carrito.map(it => (
              <li key={it.id_producto}>
                <ProductoImagen producto={{ nombre: it.n, imagen_url: it.img, categoria: it.cat, subcategoria: it.sub }} tamano={40} radio={10} />
                <span className="pg-item-nombre"><b>{it.qty}×</b> {it.n}</span>
                <span className="pg-item-precio">{dinero(it.p * it.qty)}</span>
              </li>
            ))}
          </ul>
          {nota && <p className="pg-nota"><strong>Nota:</strong> {nota}</p>}
          <div className="pg-total"><span>Total ({totalItems})</span><strong>{dinero(totalPrecio)}</strong></div>
          <button type="button" className="cl-btn cl-btn-primario cl-btn-grande cl-btn-bloque" onClick={confirmar} disabled={procesando}>
            {textoBoton}
          </button>
          <p className="pg-legal"><Icono nombre="info" tamano={15} /> Al confirmar, tu pedido se envía a cocina. El pago se hace en caja.</p>
        </aside>
      </div>

      <BarraAccionMovil total={totalPrecio} textoBoton={procesando ? 'Enviando…' : 'Confirmar pedido'} onClick={confirmar} deshabilitado={procesando} />
    </ClienteLayout>
  )
}
