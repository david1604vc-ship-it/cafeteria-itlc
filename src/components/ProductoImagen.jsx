// =====================================================================
//  components/ProductoImagen.jsx — La "foto" de un producto
// ---------------------------------------------------------------------
//  - Si el producto tiene foto (imagen_url = https://... ), la muestra.
//  - Si no (o si la foto no carga), muestra una tarjeta del color de su
//    categoría con un ícono: Comida naranja, Bebidas turquesa, etc.
//
//  Ocupa todo el espacio de su contenedor: el tamaño lo decide quien
//  la usa (por CSS del contenedor o con la prop "tamano").
// =====================================================================

import { useState } from 'react'
import Icono from './Icono'
import { estiloCategoria, iconoProducto, esFoto } from '../utils/catalogo'
import { urlRecurso } from '../api/axios'

export default function ProductoImagen({ producto, tamano, radio, className = '' }) {
  const url = producto?.imagen_url
  // Recuerda qué URL falló; si la foto cambia se vuelve a intentar
  const [urlFallida, setUrlFallida] = useState(null)
  const falloFoto = urlFallida === url
  const estilo = estiloCategoria(producto?.categoria)
  const caja = {
    width: tamano || '100%',
    height: tamano || '100%',
    borderRadius: radio,
    overflow: 'hidden',
    flexShrink: 0,
  }

  if (esFoto(url) && !falloFoto) {
    return (
      <div className={`producto-imagen ${className}`} style={caja}>
        <img
          src={urlRecurso(url)}
          alt={producto?.nombre || ''}
          loading="lazy"
          onError={() => setUrlFallida(url)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>
    )
  }

  // El ícono mide ~40 % del lado de la tarjeta
  const lado = typeof tamano === 'number' ? tamano : 96
  return (
    <div
      className={`producto-imagen producto-imagen-vacia ${className}`}
      style={{ ...caja, background: estilo.fondo, color: estilo.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      role="img"
      aria-label={producto?.nombre || 'Producto'}
    >
      <Icono nombre={iconoProducto(producto)} tamano={Math.max(18, Math.round(lado * 0.4))} grosor={1.6} />
    </div>
  )
}
