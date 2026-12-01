// =====================================================================
//  pages/Pedido.jsx — CARRITO del cliente (ruta /pedido)
// ---------------------------------------------------------------------
//  Lista lo que el cliente va a pedir: puede cambiar cantidades, quitar
//  productos y escribir una nota para cocina. Después pasa a /pago, donde
//  elige el método de pago y confirma.
//
//  El carrito vive en CartContext (y en localStorage), así que no se
//  pierde al recargar ni al cambiar de pantalla.
// =====================================================================

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ClienteLayout from '../components/ClienteLayout'
import ProductoImagen from '../components/ProductoImagen'
import Icono from '../components/Icono'
import { BarraAccionMovil } from '../components/BarraInferior'
import { useCart } from '../context/CartContext'
import { dinero } from '../utils/formato'
import './Pedido.css'

export default function Pedido() {
  const navigate = useNavigate()
  const { carrito, cambiarCantidad, eliminarItem, vaciar, totalItems, totalPrecio } = useCart()
  const [nota, setNota] = useState('')

  const continuar = () => navigate('/pago', { state: { nota: nota.trim() } })

  if (carrito.length === 0) {
    return (
      <ClienteLayout activo="carrito">
        <div className="cl-tarjeta cl-vacio pe-vacio">
          <div className="cl-vacio-icono"><Icono nombre="carrito" tamano={32} /></div>
          <h2>Tu carrito está vacío</h2>
          <p>Agrega productos desde el menú para hacer tu pedido.</p>
          <button type="button" className="cl-btn cl-btn-primario" onClick={() => navigate('/menu')}>Ir al menú</button>
        </div>
      </ClienteLayout>
    )
  }

  return (
    <ClienteLayout activo="carrito" conBarraAccion>
      <div className="cl-encabezado">
        <div>
          <h1 className="cl-titulo">Tu carrito</h1>
          <p className="cl-subtitulo">{totalItems} {totalItems === 1 ? 'producto' : 'productos'}</p>
        </div>
        <Link to="/menu" className="cl-btn cl-btn-secundario"><Icono nombre="flechaIzq" tamano={18} /> Seguir comprando</Link>
      </div>

      <div className="pe-columnas">
        <section className="cl-tarjeta pe-lista">
          <ul>
            {carrito.map(it => (
              <li key={it.id_producto} className="pe-item">
                <ProductoImagen producto={{ nombre: it.n, imagen_url: it.img, categoria: it.cat, subcategoria: it.sub }} tamano={64} radio={14} />
                <div className="pe-item-info">
                  <h3>{it.n}</h3>
                  <span>{dinero(it.p)}{it.u ? ` · ${it.u}` : ''}</span>
                </div>
                <div className="pe-cantidad" role="group" aria-label={`Cantidad de ${it.n}`}>
                  <button type="button" onClick={() => cambiarCantidad(it.id_producto, -1)} aria-label="Quitar uno">
                    <Icono nombre={it.qty === 1 ? 'basura' : 'menos'} tamano={16} />
                  </button>
                  <span>{it.qty}</span>
                  <button type="button" onClick={() => cambiarCantidad(it.id_producto, 1)} aria-label="Agregar uno">
                    <Icono nombre="mas" tamano={16} />
                  </button>
                </div>
                <strong className="pe-item-subtotal">{dinero(it.p * it.qty)}</strong>
                <button type="button" className="pe-quitar" onClick={() => eliminarItem(it.id_producto)} aria-label={`Quitar ${it.n} del carrito`} title="Quitar">
                  <Icono nombre="cerrar" tamano={16} />
                </button>
              </li>
            ))}
          </ul>

          <div className="pe-nota cl-campo">
            <label htmlFor="pe-nota">Nota para cocina <span>(opcional)</span></label>
            <textarea id="pe-nota" className="cl-input" maxLength={255} rows={2}
              placeholder="Ej. sin cebolla, salsa aparte, para llevar…" value={nota} onChange={e => setNota(e.target.value)} />
          </div>

          <button type="button" className="pe-vaciar" onClick={() => window.confirm('¿Vaciar el carrito?') && vaciar()}>
            <Icono nombre="basura" tamano={15} /> Vaciar carrito
          </button>
        </section>

        <aside className="cl-tarjeta pe-resumen">
          <h2>Resumen</h2>
          <dl>
            <div><dt>Productos ({totalItems})</dt><dd>{dinero(totalPrecio)}</dd></div>
            <div className="pe-total"><dt>Total</dt><dd>{dinero(totalPrecio)}</dd></div>
          </dl>
          <button type="button" className="cl-btn cl-btn-primario cl-btn-grande cl-btn-bloque" onClick={continuar}>
            Continuar al pago <Icono nombre="flechaDer" tamano={18} />
          </button>
          <p className="pe-aviso"><Icono nombre="info" tamano={16} /> Aún no se cobra nada. Pagas en caja cuando recojas tu pedido.</p>
        </aside>
      </div>

      <BarraAccionMovil total={totalPrecio} textoBoton="Continuar al pago" onClick={continuar} />
    </ClienteLayout>
  )
}
