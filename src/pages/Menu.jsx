// =====================================================================
//  pages/Menu.jsx — Menú del CLIENTE
// ---------------------------------------------------------------------
//  - Buscador por nombre o descripción
//  - Filtros por categoría (Comida, Bebidas…) y, dentro de una categoría,
//    por subcategoría (Café, Frappés…)
//  - Tarjetas de producto con "Agregar" o controles de cantidad
//  - En celular, una barra fija "Ver carrito" cuando hay productos
//
//  La categoría elegida se guarda en la URL (/menu?cat=2) para que el
//  Inicio pueda mandar directo a una categoría y el botón "atrás" funcione.
// =====================================================================

import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import ClienteLayout from '../components/ClienteLayout'
import TarjetaProducto from '../components/TarjetaProducto'
import Icono from '../components/Icono'
import { BarraAccionMovil } from '../components/BarraInferior'
import { useCart } from '../context/CartContext'
import { iconoCategoria, nombreSubcategoria } from '../utils/catalogo'
import './Menu.css'

// Quita acentos y mayúsculas para buscar "cafe" y encontrar "Café"
const normalizar = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function Menu() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { totalItems, totalPrecio } = useCart()

  const [categorias, setCategorias] = useState([])
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [sub, setSub] = useState(null)

  const categoriaId = params.get('cat') ? Number(params.get('cat')) : null

  useEffect(() => {
    let vivo = true
    ;(async () => {
      try {
        const [cats, prods] = await Promise.all([api.get('/menu/categorias'), api.get('/menu/productos')])
        if (!vivo) return
        setCategorias(cats.data)
        // Productos de $0 (p. ej. avisos de promoción) no se pueden pedir
        setProductos(prods.data.filter(p => Number(p.precio) > 0))
      } catch {
        if (vivo) setError('No se pudo cargar el menú. Revisa tu conexión e inténtalo de nuevo.')
      } finally {
        if (vivo) setCargando(false)
      }
    })()
    return () => { vivo = false }
  }, [])

  // Solo categorías que tienen productos
  const categoriasConProductos = useMemo(
    () => categorias.filter(c => productos.some(p => p.id_categoria === c.id_categoria)),
    [categorias, productos]
  )

  const elegirCategoria = (id) => {
    setSub(null)
    setBusqueda('')
    setParams(id ? { cat: String(id) } : {}, { replace: true })
  }

  // Subcategorías de la categoría elegida (para los filtros secundarios)
  const subcategorias = useMemo(() => {
    if (!categoriaId) return []
    return [...new Set(productos.filter(p => p.id_categoria === categoriaId).map(p => p.subcategoria).filter(Boolean))]
  }, [productos, categoriaId])

  // Productos visibles según búsqueda, categoría y subcategoría
  const visibles = useMemo(() => {
    const q = normalizar(busqueda.trim())
    return productos.filter(p =>
      (!q || normalizar(p.nombre).includes(q) || normalizar(p.descripcion).includes(q)) &&
      (q || !categoriaId || p.id_categoria === categoriaId) &&
      (q || !sub || p.subcategoria === sub)
    )
  }, [productos, busqueda, categoriaId, sub])

  // Agrupados por categoría (cuando se ve "Todo" o se busca)
  const secciones = useMemo(() =>
    categoriasConProductos
      .map(c => ({ ...c, productos: visibles.filter(p => p.id_categoria === c.id_categoria) }))
      .filter(c => c.productos.length > 0),
  [categoriasConProductos, visibles])

  const categoriaActual = categorias.find(c => c.id_categoria === categoriaId)

  return (
    <ClienteLayout activo="menu" conBarraAccion={totalItems > 0}>
      <div className="cl-encabezado mn-encabezado">
        <div>
          <h1 className="cl-titulo">{categoriaActual && !busqueda ? categoriaActual.nombre : 'Menú'}</h1>
          <p className="cl-subtitulo">
            {cargando ? 'Cargando…' : `${visibles.length} ${visibles.length === 1 ? 'producto' : 'productos'}${busqueda ? ` para “${busqueda}”` : ''}`}
          </p>
        </div>
        <label className="mn-buscar">
          <Icono nombre="buscar" tamano={18} />
          <span className="solo-lector">Buscar en el menú</span>
          <input type="search" placeholder="Buscar en el menú…" value={busqueda} onChange={e => setBusqueda(e.target.value)} />
          {busqueda && (
            <button type="button" onClick={() => setBusqueda('')} aria-label="Borrar búsqueda"><Icono nombre="cerrar" tamano={16} /></button>
          )}
        </label>
      </div>

      {/* Filtros: quedan pegados arriba al desplazarse */}
      <div className="mn-filtros">
        <div className="mn-chips" role="tablist" aria-label="Categorías">
          <button type="button" role="tab" aria-selected={!categoriaId} className={`cl-chip${!categoriaId ? ' activo' : ''}`} onClick={() => elegirCategoria(null)}>
            Todo
          </button>
          {categoriasConProductos.map(c => (
            <button key={c.id_categoria} type="button" role="tab" aria-selected={categoriaId === c.id_categoria}
              className={`cl-chip${categoriaId === c.id_categoria ? ' activo' : ''}`} onClick={() => elegirCategoria(c.id_categoria)}>
              <Icono nombre={iconoCategoria(c.nombre)} tamano={16} />
              {c.nombre}
            </button>
          ))}
        </div>
        {subcategorias.length > 1 && !busqueda && (
          <div className="mn-subchips">
            <button type="button" className={`mn-subchip${!sub ? ' activo' : ''}`} onClick={() => setSub(null)}>Todos</button>
            {subcategorias.map(s => (
              <button key={s} type="button" className={`mn-subchip${sub === s ? ' activo' : ''}`} onClick={() => setSub(s)}>
                {nombreSubcategoria(s)}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <div className="cl-alerta cl-alerta-error">{error}</div>}

      {cargando ? (
        <div className="mn-grid">{[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="cl-esqueleto" style={{ height: 300 }} />)}</div>
      ) : visibles.length === 0 && !error ? (
        <div className="cl-tarjeta cl-vacio">
          <div className="cl-vacio-icono"><Icono nombre="buscar" tamano={32} /></div>
          <h2>No encontramos productos</h2>
          <p>Prueba con otra palabra o revisa todas las categorías.</p>
          <button type="button" className="cl-btn cl-btn-secundario" onClick={() => elegirCategoria(null)}>Ver todo el menú</button>
        </div>
      ) : categoriaId && !busqueda ? (
        <div className="mn-grid">{visibles.map(p => <TarjetaProducto key={p.id_producto} producto={p} />)}</div>
      ) : (
        secciones.map(c => (
          <section key={c.id_categoria} className="mn-seccion">
            <div className="mn-seccion-cab">
              <h2><Icono nombre={iconoCategoria(c.nombre)} tamano={22} /> {c.nombre}</h2>
              {!busqueda && (
                <button type="button" className="cl-btn cl-btn-texto" onClick={() => elegirCategoria(c.id_categoria)}>
                  Ver {c.productos.length} <Icono nombre="flechaDer" tamano={16} />
                </button>
              )}
            </div>
            <div className="mn-grid">
              {(busqueda ? c.productos : c.productos.slice(0, 8)).map(p => <TarjetaProducto key={p.id_producto} producto={p} />)}
            </div>
          </section>
        ))
      )}

      {totalItems > 0 && (
        <BarraAccionMovil
          etiqueta={`${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}`}
          total={totalPrecio}
          textoBoton="Ver carrito"
          onClick={() => navigate('/pedido')}
        />
      )}
    </ClienteLayout>
  )
}
