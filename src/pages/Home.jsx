// =====================================================================
//  pages/Home.jsx — Inicio del CLIENTE
// ---------------------------------------------------------------------
//  1. Aviso del pedido en curso (si el cliente tiene uno sin entregar)
//  2. Portada con el mensaje principal y accesos a las categorías
//  3. "Cómo funciona" en 3 pasos
//  4. Promociones (tabla promociones)
//  5. Productos populares
// =====================================================================

import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import ClienteLayout from '../components/ClienteLayout'
import TarjetaProducto from '../components/TarjetaProducto'
import Icono from '../components/Icono'
import { estiloCategoria, iconoCategoria } from '../utils/catalogo'
import { usuarioActual } from '../utils/sesion'
import './Home.css'

const PASOS = [
  { icono: 'menu',     titulo: 'Elige',    texto: 'Explora el menú y agrega lo que se te antoje.' },
  { icono: 'check',    titulo: 'Confirma', texto: 'Envía tu pedido: llega directo a cocina.' },
  { icono: 'dinero',   titulo: 'Recoge',   texto: 'Cuando esté listo, paga en caja con tu folio.' },
]

const ACTIVOS = ['pendiente', 'preparando', 'listo']

// Saludo según la hora del día
const saludo = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
}

export default function Home() {
  const navigate = useNavigate()
  const usuario = usuarioActual()
  const [promos, setPromos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [populares, setPopulares] = useState([])
  const [pedidoActivo, setPedidoActivo] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let vivo = true
    ;(async () => {
      // Cada consulta es independiente: si una falla, el resto se muestra
      const [pr, cats, prods, mis] = await Promise.all([
        api.get('/menu/promociones').catch(() => ({ data: [] })),
        api.get('/menu/categorias').catch(() => ({ data: [] })),
        api.get('/menu/productos').catch(() => ({ data: [] })),
        api.get('/pedidos/mis').catch(() => ({ data: [] })),
      ])
      if (!vivo) return
      setPromos(pr.data)
      setCategorias(cats.data.filter(c => c.nombre !== 'Promociones'))
      // Populares: algunos de cada categoría (solo productos con precio)
      const conPrecio = prods.data.filter(p => Number(p.precio) > 0)
      const porCategoria = {}
      for (const p of conPrecio) (porCategoria[p.categoria] ||= []).push(p)
      setPopulares(Object.values(porCategoria).flatMap(lista => lista.slice(0, 2)).slice(0, 8))
      // Si hay uno listo, ese es el más importante de avisar
      setPedidoActivo(mis.data.find(p => p.estado === 'listo') || mis.data.find(p => ACTIVOS.includes(p.estado)) || null)
      setCargando(false)
    })()
    return () => { vivo = false }
  }, [])

  return (
    <ClienteLayout activo="inicio">
      {/* ── Pedido en curso ── */}
      {pedidoActivo && (
        <Link to="/mis-pedidos" className={`ho-aviso ho-aviso-${pedidoActivo.estado}`}>
          <span className="ho-aviso-icono">
            <Icono nombre={pedidoActivo.estado === 'listo' ? 'checkCirculo' : 'reloj'} tamano={22} />
          </span>
          <span className="ho-aviso-texto">
            <strong>
              {pedidoActivo.estado === 'listo'
                ? `¡Tu pedido ${pedidoActivo.folio} está listo! Pasa a caja.`
                : `Tu pedido ${pedidoActivo.folio} está ${pedidoActivo.estado === 'preparando' ? 'en preparación' : 'recibido en cocina'}`}
            </strong>
            <small>Toca para ver el estado</small>
          </span>
          <Icono nombre="flechaDer" tamano={20} />
        </Link>
      )}

      {/* ── Portada ── */}
      <section className="ho-portada">
        <div className="ho-portada-texto">
          <span className="ho-eyebrow">{saludo()}{usuario?.nombre ? `, ${usuario.nombre}` : ''}</span>
          <h1>Pide desde tu celular y recoge <span>sin hacer fila.</span></h1>
          <p>El menú de la Cafetería 2 del ITLC, a un toque. Tu pedido llega directo a cocina y pagas en caja al recogerlo.</p>
          <div className="ho-portada-acciones">
            <button type="button" className="cl-btn cl-btn-primario cl-btn-grande" onClick={() => navigate('/menu')}>
              Ver el menú <Icono nombre="flechaDer" tamano={18} />
            </button>
            <button type="button" className="cl-btn cl-btn-secundario cl-btn-grande" onClick={() => navigate('/mis-pedidos')}>
              Mis pedidos
            </button>
          </div>
        </div>

        <div className="ho-categorias" aria-label="Categorías">
          {(cargando ? [{}, {}, {}, {}] : categorias).map((c, i) => {
            if (!c.nombre) return <div key={i} className="ho-cat cl-esqueleto" />
            const estilo = estiloCategoria(c.nombre)
            return (
              <Link key={c.id_categoria} to={`/menu?cat=${c.id_categoria}`} className="ho-cat"
                style={{ background: estilo.fondo, color: estilo.color }}>
                <Icono nombre={iconoCategoria(c.nombre)} tamano={30} grosor={1.7} />
                <span>{c.nombre}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ── Cómo funciona ── */}
      <section className="ho-pasos">
        {PASOS.map((p, i) => (
          <div key={p.titulo} className="ho-paso">
            <span className="ho-paso-num">{i + 1}</span>
            <span className="ho-paso-icono"><Icono nombre={p.icono} tamano={20} /></span>
            <div>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ── Promociones ── */}
      {promos.length > 0 && (
        <section className="ho-seccion">
          <div className="ho-seccion-cab">
            <h2>Promociones</h2>
          </div>
          <div className="ho-promos">
            {promos.map(pr => (
              <article key={pr.id_promocion} className="ho-promo">
                <span className="ho-promo-etiqueta">{pr.descuento || 'Promo'}</span>
                <h3>{pr.titulo}</h3>
                <p>{pr.descripcion}</p>
                {pr.producto_nombre && <span className="ho-promo-prod"><Icono nombre="etiqueta" tamano={14} /> {pr.producto_nombre}</span>}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ── Populares ── */}
      <section className="ho-seccion">
        <div className="ho-seccion-cab">
          <h2>Lo más pedido</h2>
          <Link to="/menu" className="cl-btn cl-btn-texto">Ver todo el menú <Icono nombre="flechaDer" tamano={16} /></Link>
        </div>
        <div className="ho-grid">
          {cargando
            ? [1, 2, 3, 4].map(i => <div key={i} className="cl-esqueleto" style={{ height: 300 }} />)
            : populares.map(p => <TarjetaProducto key={p.id_producto} producto={p} />)}
        </div>
      </section>
    </ClienteLayout>
  )
}
