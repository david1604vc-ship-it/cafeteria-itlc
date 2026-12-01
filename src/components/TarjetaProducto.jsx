// =====================================================================
//  components/TarjetaProducto.jsx — Un producto del menú
// ---------------------------------------------------------------------
//  Muestra foto (o ícono), nombre, descripción, unidad y precio.
//  - Si el producto NO está en el carrito: botón "Agregar".
//  - Si ya está: controles − cantidad + (como en las apps de comida).
//  En computadora es una tarjeta vertical; en celular, una fila.
// =====================================================================

import Icono from './Icono'
import ProductoImagen from './ProductoImagen'
import { useCart } from '../context/CartContext'
import { dinero } from '../utils/formato'
import './TarjetaProducto.css'

export default function TarjetaProducto({ producto }) {
  const { carrito, agregarItem, cambiarCantidad } = useCart()
  const enCarrito = carrito.find(it => it.id_producto === producto.id_producto)

  return (
    <article className={`tp${enCarrito ? ' tp-en-carrito' : ''}`}>
      <div className="tp-imagen">
        <ProductoImagen producto={producto} />
      </div>
      <div className="tp-cuerpo">
        <h3 className="tp-nombre">{producto.nombre}</h3>
        {producto.descripcion && <p className="tp-desc">{producto.descripcion}</p>}
        <div className="tp-pie">
          <div className="tp-precio-bloque">
            <span className="tp-precio">{dinero(producto.precio)}</span>
            {producto.unidad && <span className="tp-unidad">{producto.unidad}</span>}
          </div>

          {enCarrito ? (
            <div className="tp-cantidad" role="group" aria-label={`Cantidad de ${producto.nombre}`}>
              <button type="button" onClick={() => cambiarCantidad(producto.id_producto, -1)} aria-label="Quitar uno">
                <Icono nombre={enCarrito.qty === 1 ? 'basura' : 'menos'} tamano={16} grosor={2.2} />
              </button>
              <span aria-live="polite">{enCarrito.qty}</span>
              <button type="button" onClick={() => cambiarCantidad(producto.id_producto, 1)} aria-label="Agregar uno">
                <Icono nombre="mas" tamano={16} grosor={2.4} />
              </button>
            </div>
          ) : (
            <button type="button" className="tp-agregar" onClick={() => agregarItem(producto)} aria-label={`Agregar ${producto.nombre} al carrito`}>
              <Icono nombre="mas" tamano={18} grosor={2.4} />
              <span>Agregar</span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
