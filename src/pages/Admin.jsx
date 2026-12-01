import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { cerrarSesion, usuarioActual } from '../utils/sesion'
import BarraInferior from '../components/BarraInferior'
import Icono from '../components/Icono'
import ProductoImagen from '../components/ProductoImagen'
import { reducirImagen } from '../utils/imagen'

// Opciones de la barra inferior en celular (mismas que el menú lateral)
const itemsAdminMovil = (goTo) => [
  { clave: 'dashboard', texto: 'Inicio', onClick: () => goTo('dashboard'),
    icono: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/> },
  { clave: 'usuarios', texto: 'Usuarios', onClick: () => goTo('usuarios'),
    icono: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></> },
  { clave: 'productos', texto: 'Productos', onClick: () => goTo('productos'),
    icono: <><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></> },
  { clave: 'historial', texto: 'Historial', onClick: () => goTo('historial'),
    icono: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></> },
  { clave: 'salir', texto: 'Salir', onClick: () => cerrarSesion(),
    icono: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></> },
]
import './Admin.css'

function Sidebar({ screen, goTo }) {
  return (
    <div className="ad-sidebar">
      <div className="ad-brand">
        <div className="ad-avatar"><Icono nombre="usuario" tamano={20} /></div>
        <div>
          <div className="ad-name">Administrador</div>
          <div className="ad-role">Panel de control</div>
        </div>
      </div>
      <nav className="ad-nav">
        <div className={`ad-item ${screen === 'dashboard' ? 'active' : ''}`} onClick={() => goTo('dashboard')}>
          <svg className="ad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
          Administrador
        </div>
        <div className={`ad-item ${screen === 'usuarios' ? 'active' : ''}`} onClick={() => goTo('usuarios')}>
          <svg className="ad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Usuarios
        </div>
        <div className={`ad-item ${screen === 'productos' ? 'active' : ''}`} onClick={() => goTo('productos')}>
          <svg className="ad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>
          Productos
        </div>
        <div className={`ad-item ${screen === 'historial' ? 'active' : ''}`} onClick={() => goTo('historial')}>
          <svg className="ad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Historial
        </div>

      </nav>
      <div className="ad-footer">
        <div className="ad-logout" onClick={() => cerrarSesion()}>
          <svg className="ad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Cerrar sesión
        </div>
      </div>
    </div>
  )
}

// ── Modal de producto (crear / editar) ───────────────────────────────────

const PRODUCTO_VACIO = {
  id_categoria: '', nombre: '', descripcion: '', precio: '',
  unidad: '', subcategoria: '', imagen_url: '', disponible: 1,
}

function ModalProducto({ inicial, categorias, onCerrar, onGuardado }) {
  const [form, setForm] = useState(inicial || PRODUCTO_VACIO)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  // Foto: archivo ya reducido, su vista previa y si se pidió quitar la actual
  const [foto, setFoto] = useState(null)          // { blob, url }
  const [quitarFotoActual, setQuitarFotoActual] = useState(false)
  const [procesandoFoto, setProcesandoFoto] = useState(false)
  const [verEnlace, setVerEnlace] = useState(false)

  const elegirFoto = async (e) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''                 // permite volver a elegir el mismo archivo
    if (!archivo) return
    setProcesandoFoto(true)
    setError('')
    try {
      const blob = await reducirImagen(archivo)
      if (foto) URL.revokeObjectURL(foto.url)
      setFoto({ blob, url: URL.createObjectURL(blob) })
      setQuitarFotoActual(false)
    } catch (err) {
      setError(err.message || 'No se pudo leer la foto')
    } finally {
      setProcesandoFoto(false)
    }
  }

  const quitarFoto = () => {
    if (foto) URL.revokeObjectURL(foto.url)
    setFoto(null)
    setQuitarFotoActual(true)
    set('imagen_url', '')
  }

  const tieneFoto = Boolean(foto) || (!quitarFotoActual && /^(https?:\/\/|\/)/.test(form.imagen_url || ''))

  const esEdicion = !!(inicial && inicial.id_producto)

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const guardar = async () => {
    if (!form.id_categoria || !form.nombre.trim() || form.precio === '' || isNaN(Number(form.precio))) {
      setError('Completa categoría, nombre y un precio válido')
      return
    }
    setGuardando(true)
    setError('')
    try {
      const payload = {
        id_categoria: Number(form.id_categoria),
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        precio: Number(form.precio),
        unidad: form.unidad.trim(),
        subcategoria: form.subcategoria.trim().toLowerCase(),
        // El enlace solo se manda si se escribió a mano (las fotos subidas
        // las guarda el servidor en el paso 2)
        ...(verEnlace && !foto ? { imagen_url: form.imagen_url.trim() } : {}),
        disponible: Number(form.disponible),
      }
      // 1) Guardar los datos del producto
      let id = inicial?.id_producto
      if (esEdicion) {
        await api.put(`/menu/productos/${id}`, payload)
      } else {
        const { data } = await api.post('/menu/productos', payload)
        id = data.id_producto
      }
      // 2) Subir la foto nueva o quitar la anterior
      if (foto) {
        const datos = new FormData()
        datos.append('foto', foto.blob, 'foto.jpg')
        await api.post(`/menu/productos/${id}/foto`, datos)
      } else if (quitarFotoActual && esEdicion) {
        await api.delete(`/menu/productos/${id}/foto`)
      }
      onGuardado()
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al guardar el producto')
      setGuardando(false)
    }
  }

  return (
    <div className="ad-modal-overlay" onClick={onCerrar}>
      <div className="ad-modal" onClick={e => e.stopPropagation()}>
        <div className="ad-modal-header">
          <span className="ad-modal-title">{esEdicion ? 'Editar producto' : 'Nuevo producto'}</span>
          <button className="ad-modal-close" onClick={onCerrar} aria-label="Cerrar"><Icono nombre="cerrar" tamano={18} /></button>
        </div>

        <div className="ad-modal-body">
          <div className="ad-form-grid">
            <label className="ad-field">
              <span>Categoría *</span>
              <select value={form.id_categoria} onChange={e => set('id_categoria', e.target.value)}>
                <option value="">Selecciona...</option>
                {categorias.map(c => (
                  <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>
                ))}
              </select>
            </label>
            <label className="ad-field">
              <span>Precio ($) *</span>
              <input
                type="number" min="0" step="0.01"
                value={form.precio}
                onChange={e => set('precio', e.target.value)}
                placeholder="0.00"
              />
            </label>
            <label className="ad-field ad-field-full">
              <span>Nombre *</span>
              <input
                type="text" maxLength={100}
                value={form.nombre}
                onChange={e => set('nombre', e.target.value)}
                placeholder="Ej: Café Americano"
              />
            </label>
            <label className="ad-field ad-field-full">
              <span>Descripción</span>
              <textarea
                rows="2" maxLength={300}
                value={form.descripcion}
                onChange={e => set('descripcion', e.target.value)}
                placeholder="Descripción corta del producto"
              />
            </label>
            <label className="ad-field">
              <span>Unidad</span>
              <input
                type="text" maxLength={50}
                value={form.unidad}
                onChange={e => set('unidad', e.target.value)}
                placeholder="Ej: 1 vaso, 3 piezas"
              />
            </label>
            <label className="ad-field">
              <span>Subcategoría</span>
              <input
                type="text" maxLength={50}
                value={form.subcategoria}
                onChange={e => set('subcategoria', e.target.value)}
                placeholder="Ej: cafe, frappe, sandwich"
              />
            </label>
            <div className="ad-field ad-field-full">
              <span>Foto del producto</span>
              <div className="ad-foto">
                <div className="ad-foto-vista">
                  {foto
                    ? <img src={foto.url} alt="Vista previa" />
                    : <ProductoImagen
                        producto={{
                          nombre: form.nombre,
                          imagen_url: quitarFotoActual ? '' : form.imagen_url,
                          subcategoria: form.subcategoria,
                          categoria: categorias.find(c => String(c.id_categoria) === String(form.id_categoria))?.nombre,
                        }}
                      />}
                </div>
                <div className="ad-foto-acciones">
                  <label className="ad-btn-primary ad-foto-subir">
                    <Icono nombre="imagen" tamano={16} />
                    {procesandoFoto ? 'Procesando…' : tieneFoto ? 'Cambiar foto' : 'Subir foto'}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={elegirFoto} disabled={procesandoFoto} hidden />
                  </label>
                  {tieneFoto && (
                    <button type="button" className="ad-btn-secondary" onClick={quitarFoto}>
                      <Icono nombre="basura" tamano={15} /> Quitar
                    </button>
                  )}
                  <small>JPG, PNG o WEBP. Se reduce automáticamente. Sin foto se muestra el ícono de la categoría.</small>
                  <button type="button" className="ad-foto-enlace" onClick={() => setVerEnlace(v => !v)}>
                    {verEnlace ? 'Ocultar enlace' : 'O usar un enlace de internet'}
                  </button>
                </div>
              </div>
              {verEnlace && (
                <input
                  type="url" maxLength={255} style={{ marginTop: 8 }}
                  value={form.imagen_url}
                  onChange={e => { set('imagen_url', e.target.value); setQuitarFotoActual(false) }}
                  placeholder="https://… (enlace directo a la foto)"
                />
              )}
            </div>
            <label className="ad-field">
              <span>Estado</span>
              <select value={form.disponible} onChange={e => set('disponible', e.target.value)}>
                <option value="1">Disponible</option>
                <option value="0">Oculto (no disponible)</option>
              </select>
            </label>
          </div>
          {error && <div className="ad-form-error">{error}</div>}
        </div>

        <div className="ad-modal-footer">
          <button className="ad-btn-secondary" onClick={onCerrar} disabled={guardando}>Cancelar</button>
          <button className="ad-btn-primary" onClick={guardar} disabled={guardando || procesandoFoto}>
            {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear producto'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Modal de usuario (crear) ──────────────────────────────────────────────
// El administrador crea aquí las cuentas del personal (cocina, cajero) y de
// otros administradores. Los clientes normalmente se registran solos.

const ROLES_OPCIONES = [
  { id: 3, nombre: 'cocina',        texto: 'Cocina',        desc: 'Ve los pedidos por preparar y los marca como listos' },
  { id: 4, nombre: 'cajero',        texto: 'Cajero',        desc: 'Cobra, entrega, vende en mostrador y hace el corte' },
  { id: 1, nombre: 'administrador', texto: 'Administrador', desc: 'Acceso total: usuarios, productos e historial' },
  { id: 2, nombre: 'cliente',       texto: 'Cliente',       desc: 'Pide desde la app' },
]

const USUARIO_VACIO = { nombre: '', apellido: '', telefono: '', contrasena: '', id_rol: 3 }

function ModalUsuario({ onCerrar, onGuardado }) {
  const [form, setForm] = useState(USUARIO_VACIO)
  const [verPass, setVerPass] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const guardar = async () => {
    // Validación rápida aquí; el backend vuelve a validar todo
    if (form.nombre.trim().length < 2 || form.apellido.trim().length < 2) return setError('Escribe nombre y apellido')
    if (!/^[0-9]{10}$/.test(form.telefono)) return setError('El teléfono debe tener 10 dígitos')
    if (form.contrasena.length < 8 || !/[a-zA-Z]/.test(form.contrasena) || !/[0-9]/.test(form.contrasena)) {
      return setError('La contraseña debe tener mínimo 8 caracteres, con letras y números')
    }
    setGuardando(true)
    setError('')
    try {
      const { data } = await api.post('/usuarios', { ...form, nombre: form.nombre.trim(), apellido: form.apellido.trim() })
      onGuardado(data.mensaje)
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al crear el usuario')
      setGuardando(false)
    }
  }

  return (
    <div className="ad-modal-overlay" onClick={onCerrar}>
      <div className="ad-modal" onClick={e => e.stopPropagation()}>
        <div className="ad-modal-header">
          <span className="ad-modal-title">Nuevo usuario</span>
          <button className="ad-modal-close" onClick={onCerrar} aria-label="Cerrar"><Icono nombre="cerrar" tamano={18} /></button>
        </div>
        <div className="ad-modal-body">
          <div className="ad-field ad-field-full" style={{ marginBottom: 14 }}>
            <span>Rol *</span>
            <div className="ad-roles">
              {ROLES_OPCIONES.map(r => (
                <button key={r.id} type="button"
                  className={`ad-rol-opcion ad-rol-${r.nombre}${form.id_rol === r.id ? ' activo' : ''}`}
                  onClick={() => set('id_rol', r.id)}>
                  <strong>{r.texto}</strong>
                  <small>{r.desc}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="ad-form-grid">
            <label className="ad-field">
              <span>Nombre *</span>
              <input type="text" maxLength={50} value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Ej: María" />
            </label>
            <label className="ad-field">
              <span>Apellido *</span>
              <input type="text" maxLength={50} value={form.apellido} onChange={e => set('apellido', e.target.value)} placeholder="Ej: López" />
            </label>
            <label className="ad-field">
              <span>Teléfono (es su usuario) *</span>
              <input type="tel" inputMode="numeric" maxLength={10} value={form.telefono}
                onChange={e => set('telefono', e.target.value.replace(/\D/g, ''))} placeholder="10 dígitos" />
            </label>
            <label className="ad-field">
              <span>Contraseña inicial *</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <input type={verPass ? 'text' : 'password'} maxLength={64} value={form.contrasena}
                  onChange={e => set('contrasena', e.target.value)} placeholder="Mín. 8, letras y números" style={{ flex: 1 }} />
                <button type="button" className="ad-btn-secondary" onClick={() => setVerPass(v => !v)}>{verPass ? 'Ocultar' : 'Ver'}</button>
              </div>
            </label>
          </div>
          <p className="ad-ayuda">La persona entra con su teléfono y esta contraseña. Puede cambiarla con “¿Olvidaste tu contraseña?”.</p>
          {error && <div className="ad-form-error">{error}</div>}
        </div>
        <div className="ad-modal-footer">
          <button className="ad-btn-secondary" onClick={onCerrar} disabled={guardando}>Cancelar</button>
          <button className="ad-btn-primary" onClick={guardar} disabled={guardando}>{guardando ? 'Creando...' : 'Crear usuario'}</button>
        </div>
      </div>
    </div>
  )
}

function Admin() {
  const [screen, setScreen] = useState('dashboard')
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [modalUsuario, setModalUsuario] = useState(false)
  const [filtroRol, setFiltroRol] = useState('todos')
  const [avisoUsuarios, setAvisoUsuarios] = useState('')
  const navigate = useNavigate()
  const yo = usuarioActual()

  // Stats del dashboard
  const [stats, setStats] = useState(null)

  // Productos
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [busquedaProd, setBusquedaProd] = useState('')
  const [modalProducto, setModalProducto] = useState(null) // null | PRODUCTO_VACIO | producto a editar

  // Historial
  const [pedidos, setPedidos] = useState([])
  const [filtroFecha, setFiltroFecha] = useState('')
  const [detallePedido, setDetallePedido] = useState(null)

  const cargarStats = async () => {
    try {
      const res = await api.get('/pedidos/stats/hoy')
      setStats(res.data)
    } catch {
      setStats(null)
    }
  }

  const goTo = (s) => {
    setScreen(s)
    if (s === 'usuarios') cargarUsuarios()
    if (s === 'productos') cargarProductos()
    if (s === 'dashboard') cargarStats()
    if (s === 'historial') cargarPedidos()
  }

  useEffect(() => {
    let vivo = true
    ;(async () => {
      try {
        const res = await api.get('/pedidos/stats/hoy')
        if (vivo) setStats(res.data)
      } catch {
        if (vivo) setStats(null)
      }
    })()
    return () => { vivo = false }
  }, [])

  const cargarUsuarios = async () => {
    setCargando(true)
    setError('')
    try {
      const res = await api.get('/usuarios')
      setUsuarios(res.data)
    } catch {
      setError('Error al cargar usuarios')
    } finally {
      setCargando(false)
    }
  }

  const cambiarEstado = async (id, activo) => {
    try {
      await api.put(`/usuarios/${id}/estado`, { activo: activo ? 0 : 1 })
      cargarUsuarios()
    } catch (err) {
      alert(err.response?.data?.mensaje || 'Error al cambiar estado')
    }
  }

  const desbloquear = async (id) => {
    try {
      await api.put(`/usuarios/${id}/desbloquear`)
      cargarUsuarios()
    } catch {
      alert('Error al desbloquear')
    }
  }

  const eliminar = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer.')) return
    try {
      await api.delete(`/usuarios/${id}`)
      cargarUsuarios()
    } catch (err) {
      // P. ej. "tiene pedidos registrados, desactívalo en su lugar"
      alert(err.response?.data?.mensaje || 'Error al eliminar usuario')
    }
  }

  const cambiarRol = async (u, id_rol) => {
    const rol = ROLES_OPCIONES.find(r => r.id === id_rol)
    if (!window.confirm(`¿Cambiar a ${u.nombre} ${u.apellido} al rol "${rol.texto}"?`)) return
    try {
      const { data } = await api.put(`/usuarios/${u.id_usuario}/rol`, { id_rol })
      setAvisoUsuarios(data.mensaje)
      cargarUsuarios()
    } catch (err) {
      alert(err.response?.data?.mensaje || 'Error al cambiar el rol')
    }
  }

  const usuariosFiltrados = filtroRol === 'todos' ? usuarios
    : filtroRol === 'personal' ? usuarios.filter(u => u.rol !== 'cliente')
    : usuarios.filter(u => u.rol === 'cliente')

  const cargarProductos = async () => {
    setCargando(true)
    setError('')
    try {
      const [prods, cats] = await Promise.all([
        api.get('/menu/admin/productos'),
        api.get('/menu/categorias'),
      ])
      setProductos(prods.data)
      setCategorias(cats.data)
    } catch {
      setError('Error al cargar productos')
    } finally {
      setCargando(false)
    }
  }

  const toggleDisponible = async (p) => {
    try {
      await api.put(`/menu/productos/${p.id_producto}`, { disponible: p.disponible ? 0 : 1 })
      cargarProductos()
    } catch {
      alert('Error al cambiar disponibilidad')
    }
  }

  const eliminarProducto = async (p) => {
    if (!window.confirm(`¿Ocultar "${p.nombre}" del menú? Podrás reactivarlo después.`)) return
    try {
      await api.delete(`/menu/productos/${p.id_producto}`)
      cargarProductos()
    } catch {
      alert('Error al eliminar el producto')
    }
  }

  const cargarPedidos = async () => {
    setCargando(true)
    setError('')
    try {
      const res = await api.get('/pedidos/todos')
      setPedidos(res.data)
    } catch {
      setError('Error al cargar el historial')
    } finally {
      setCargando(false)
    }
  }

  const cambiarEstadoPedido = async (id, nuevo) => {
    try {
      await api.put(`/pedidos/${id}/estado`, { estado: nuevo })
      cargarPedidos()
    } catch {
      alert('Error al actualizar estado')
    }
  }

  const fmtFecha = (f) => f
    ? new Date(f).toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : ''
  const fmtHora = (f) => f
    ? new Date(f).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    : ''

  const pedidosFiltrados = filtroFecha
    ? pedidos.filter(p => p.creado_en && p.creado_en.startsWith(filtroFecha))
    : pedidos

  const totalDia = pedidosFiltrados.reduce((a, b) => a + Number(b.total), 0)

  return (
    <div className="ad-layout">
      <Sidebar screen={screen} goTo={goTo} />
      <BarraInferior items={itemsAdminMovil(goTo)} activo={screen} />
      <div className="ad-main">

        {/* DASHBOARD */}
        {screen === 'dashboard' && (
          <div>
            <div className="ad-page-header">
              <div>
                <div className="ad-page-title">¡Bienvenido de nuevo, Administrador!</div>
                <div className="ad-page-sub">
                  Resumen de hoy · {new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
            </div>
            <div className="ad-stats-grid">
              <div className="ad-stat-card">
                <div><div className="ad-stat-label">Ventas del día</div><div className="ad-stat-val green">${stats ? stats.ventas_dia.toFixed(2) : '—'}</div></div>
                <div className="ad-stat-ico green"><Icono nombre="dinero" tamano={22} /></div>
              </div>
              <div className="ad-stat-card">
                <div><div className="ad-stat-label">Pedidos del día</div><div className="ad-stat-val blue">{stats ? stats.pedidos_dia : '—'}</div></div>
                <div className="ad-stat-ico blue"><Icono nombre="recibo" tamano={22} /></div>
              </div>
              <div className="ad-stat-card">
                <div><div className="ad-stat-label">Productos vendidos</div><div className="ad-stat-val amber">{stats ? stats.productos_vendidos : '—'}</div></div>
                <div className="ad-stat-ico amber"><Icono nombre="bolsa" tamano={22} /></div>
              </div>
            </div>
            <div className="ad-section-title">Accesos rápidos</div>
            <div className="ad-accesos">
              {[
                { icon: 'usuarios', label: 'Usuarios', screen: 'usuarios' },
                { icon: 'bolsa', label: 'Productos', screen: 'productos' },
                { icon: 'reloj', label: 'Historial', screen: 'historial' },
                { icon: 'chef', label: 'Pantalla de cocina', ruta: '/cocina' },
                { icon: 'dinero', label: 'Pantalla de caja', ruta: '/caja' },
              ].map(a => (
                <div key={a.screen || a.ruta} className="ad-acceso" onClick={() => a.ruta ? navigate(a.ruta) : goTo(a.screen)}>
                  <div className="ad-acceso-icon"><Icono nombre={a.icon} tamano={24} /></div>
                  <div className="ad-acceso-label">{a.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USUARIOS */}
        {screen === 'usuarios' && (
          <div>
            <div className="ad-page-header">
              <div>
                <div className="ad-page-title">Gestión de usuarios</div>
                <div className="ad-page-sub">Crea las cuentas de cocina y caja, y asigna roles</div>
              </div>
              <button className="ad-btn-primary" onClick={() => setModalUsuario(true)}>+ Nuevo usuario</button>
            </div>
            <div className="ad-filtros-rol">
              {[['todos', 'Todos'], ['personal', 'Personal'], ['clientes', 'Clientes']].map(([k, t]) => (
                <button key={k} type="button" className={`ad-filtro-rol${filtroRol === k ? ' activo' : ''}`} onClick={() => setFiltroRol(k)}>{t}</button>
              ))}
            </div>
            {avisoUsuarios && <p className="ad-aviso-ok">{avisoUsuarios}</p>}
            {error && <p style={{ color: '#ef5350', marginBottom: '12px', fontSize: '13px' }}>{error}</p>}
            {cargando ? (
              <p style={{ color: '#9abdc1', fontSize: '13px' }}>Cargando usuarios...</p>
            ) : (
              <div className="ad-table-card">
                <div className="ad-table-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Teléfono</th>
                      <th>Rol</th>
                      <th>Estado</th>
                      <th>Intentos</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuariosFiltrados.map(u => (
                      <tr key={u.id_usuario}>
                        <td>{u.id_usuario}</td>
                        <td>{u.nombre} {u.apellido}{u.id_usuario === yo?.id_usuario && <span className="ad-tu"> (tú)</span>}</td>
                        <td>{u.telefono}</td>
                        <td>
                          <select
                            className={`ad-rol-select ad-rol-${u.rol}`}
                            value={u.id_rol}
                            disabled={u.id_usuario === yo?.id_usuario}
                            title={u.id_usuario === yo?.id_usuario ? 'No puedes cambiar tu propio rol' : 'Cambiar rol'}
                            onChange={e => cambiarRol(u, Number(e.target.value))}
                          >
                            {ROLES_OPCIONES.map(r => <option key={r.id} value={r.id}>{r.texto}</option>)}
                          </select>
                        </td>
                        <td>
                          <span className={`ad-badge ${u.activo ? 'ad-badge-activo' : 'ad-badge-inactivo'}`}>
                            {u.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td>
                          {u.intentos_fallidos >= 5
                            ? <span className="ad-badge ad-badge-inactivo ad-badge-icono"><Icono nombre="candado" tamano={12} /> Bloqueado</span>
                            : u.intentos_fallidos
                          }
                        </td>
                        <td>
                          <div className="ad-action-btns">
                            <button
                              className={`ad-act-btn ${u.activo ? 'ad-act-baja' : 'ad-act-edit'}`}
                              title={u.activo ? 'Desactivar' : 'Activar'}
                              onClick={() => cambiarEstado(u.id_usuario, u.activo)}
                            >
                              <Icono nombre={u.activo ? 'pausa' : 'play'} tamano={15} />
                            </button>
                            {u.intentos_fallidos >= 5 && (
                              <button
                                className="ad-act-btn ad-act-edit"
                                title="Desbloquear"
                                onClick={() => desbloquear(u.id_usuario)}
                              >
                                <Icono nombre="candadoAbierto" tamano={15} />
                              </button>
                            )}
                            <button
                              className="ad-act-btn ad-act-del"
                              title="Eliminar"
                              onClick={() => eliminar(u.id_usuario)}
                            >
                              <Icono nombre="basura" tamano={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            )}
            <div className="ad-legend" style={{ marginTop: '12px' }}>
              <span><Icono nombre="pausa" tamano={13} /> Desactivar</span>
              <span><Icono nombre="play" tamano={13} /> Activar</span>
              <span><Icono nombre="candadoAbierto" tamano={13} /> Desbloquear</span>
              <span><Icono nombre="basura" tamano={13} /> Eliminar</span>
            </div>
          </div>
        )}

        {/* PRODUCTOS */}
        {screen === 'productos' && (
          <div>
            <div className="ad-page-header">
              <div><div className="ad-page-title">Productos</div></div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  className="ad-search-input"
                  placeholder="Buscar producto..."
                  value={busquedaProd}
                  onChange={e => setBusquedaProd(e.target.value)}
                />
                <button className="ad-btn-primary" onClick={() => setModalProducto(PRODUCTO_VACIO)}>+ Nuevo producto</button>
              </div>
            </div>
            {error && <p style={{ color: '#ef5350', marginBottom: '12px', fontSize: '13px' }}>{error}</p>}
            {cargando ? (
              <p style={{ color: '#9abdc1', fontSize: '13px' }}>Cargando productos...</p>
            ) : (
              <div className="ad-table-card">
                <div className="ad-table-scroll">
                <table className="ad-table">
                  <thead>
                    <tr><th>ID</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Estado</th><th>Acciones</th></tr>
                  </thead>
                  <tbody>
                    {productos
                      .filter(p => p.nombre.toLowerCase().includes(busquedaProd.toLowerCase()))
                      .map(p => (
                      <tr key={p.id_producto} style={{ opacity: p.disponible ? 1 : 0.55 }}>
                        <td>{p.id_producto}</td>
                        <td>
                          <span className="ad-prod-nombre">
                            <ProductoImagen producto={p} tamano={34} radio={8} />
                            {p.nombre}
                          </span>
                        </td>
                        <td>{p.categoria}</td>
                        <td>${Number(p.precio).toFixed(2)}</td>
                        <td>
                          <span className={`ad-badge ${p.disponible ? 'ad-badge-activo' : 'ad-badge-inactivo'}`}>
                            {p.disponible ? 'Disponible' : 'Oculto'}
                          </span>
                        </td>
                        <td>
                          <div className="ad-action-btns">
                            <button
                              className="ad-act-btn ad-act-edit"
                              title="Editar"
                              onClick={() => setModalProducto({
                                id_producto: p.id_producto,
                                id_categoria: String(p.id_categoria),
                                nombre: p.nombre,
                                descripcion: p.descripcion || '',
                                precio: String(p.precio),
                                unidad: p.unidad || '',
                                subcategoria: p.subcategoria || '',
                                imagen_url: p.imagen_url || '',
                                disponible: p.disponible,
                              })}
                            >
                              <Icono nombre="editar" tamano={15} />
                            </button>
                            <button
                              className="ad-act-btn ad-act-stock"
                              title={p.disponible ? 'Ocultar del menú' : 'Mostrar en el menú'}
                              onClick={() => toggleDisponible(p)}
                            >
                              <Icono nombre={p.disponible ? 'ojo' : 'ojoTachado'} tamano={15} />
                            </button>
                            <button
                              className="ad-act-btn ad-act-del"
                              title="Ocultar (baja lógica)"
                              onClick={() => eliminarProducto(p)}
                            >
                              <Icono nombre="basura" tamano={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            )}
            <div className="ad-legend" style={{ marginTop: '12px' }}>
              <span><Icono nombre="editar" tamano={13} /> Editar producto y precio</span>
              <span><Icono nombre="ojo" tamano={13} /> Mostrar u ocultar en el menú</span>
              <span><Icono nombre="basura" tamano={13} /> Dar de baja</span>
            </div>
          </div>
        )}

        {/* HISTORIAL */}
        {screen === 'historial' && (
          <div>
            <div className="ad-page-header">
              <div><div className="ad-page-title">Historial de pedidos</div></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="date"
                  className="ad-date-input"
                  value={filtroFecha}
                  onChange={e => setFiltroFecha(e.target.value)}
                />
                {filtroFecha && (
                  <button className="ad-btn-secondary" onClick={() => setFiltroFecha('')}>Ver todo</button>
                )}
              </div>
            </div>
            {error && <p style={{ color: '#ef5350', marginBottom: '12px', fontSize: '13px' }}>{error}</p>}
            {cargando ? (
              <p style={{ color: '#9abdc1', fontSize: '13px' }}>Cargando pedidos...</p>
            ) : pedidosFiltrados.length === 0 ? (
              <div className="ad-table-card" style={{ padding: '30px', textAlign: 'center', color: '#9abdc1' }}>
                Aún no hay pedidos registrados.
              </div>
            ) : (
              <div className="ad-table-card">
                <div className="ad-table-scroll">
                <table className="ad-table">
                  <thead>
                    <tr><th>Folio</th><th>Fecha</th><th>Hora</th><th>Cliente</th><th>Productos</th><th>Total</th><th>Pago</th><th>Estado</th><th></th></tr>
                  </thead>
                  <tbody>
                    {pedidosFiltrados.map(p => (
                      <tr key={p.id_pedido}>
                        <td><strong>{p.folio}</strong></td>
                        <td>{fmtFecha(p.creado_en)}</td>
                        <td>{fmtHora(p.creado_en)}</td>
                        <td>{p.nombre} {p.apellido}</td>
                        <td>
                          {p.productos && p.productos.length > 0
                            ? p.productos.map(d => `${d.cantidad}x ${d.nombre}`).join(', ').slice(0, 40) + (p.productos.reduce((a,b)=>a+b.cantidad,0) > 0 && p.productos.map(d=>d.nombre).join('').length > 40 ? '...' : '')
                            : '—'}
                        </td>
                        <td>${Number(p.total).toFixed(2)}</td>
                        <td>{p.metodo_pago ? p.metodo_pago.charAt(0).toUpperCase() + p.metodo_pago.slice(1) : '—'}</td>
                        <td>
                          <select
                            className="ad-estado-select ad-estado-pendiente"
                            value={p.estado}
                            onChange={e => cambiarEstadoPedido(p.id_pedido, e.target.value)}
                          >
                            {['pendiente', 'preparando', 'listo', 'entregado', 'cancelado'].map(e => (
                              <option key={e} value={e}>{e}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button className="ad-act-btn ad-act-view" title="Ver detalle" onClick={() => setDetallePedido(p)}><Icono nombre="ojo" tamano={15} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '14px 20px', borderTop: '1px solid #f0fafc' }}>
                  <span className="ad-total-label" style={{ marginRight: '8px' }}>
                    Total{filtroFecha ? ' del día' : ` (${pedidosFiltrados.length} pedidos)`}:
                  </span>
                  <span className="ad-total-val">${totalDia.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Modal de nuevo usuario */}
      {modalUsuario && (
        <ModalUsuario
          onCerrar={() => setModalUsuario(false)}
          onGuardado={(msg) => { setModalUsuario(false); setAvisoUsuarios(msg); cargarUsuarios() }}
        />
      )}

      {/* Modal de producto */}
      {modalProducto && (
        <ModalProducto
          inicial={modalProducto.id_producto ? modalProducto : null}
          categorias={categorias}
          onCerrar={() => setModalProducto(null)}
          onGuardado={() => {
            setModalProducto(null)
            cargarProductos()
            cargarStats()
          }}
        />
      )}

      {/* Modal de detalle de pedido */}
      {detallePedido && (
        <div className="ad-modal-overlay" onClick={() => setDetallePedido(null)}>
          <div className="ad-modal" onClick={e => e.stopPropagation()}>
            <div className="ad-modal-header">
              <span className="ad-modal-title">Pedido {detallePedido.folio}</span>
              <button className="ad-modal-close" onClick={() => setDetallePedido(null)} aria-label="Cerrar"><Icono nombre="cerrar" tamano={18} /></button>
            </div>
            <div className="ad-modal-body">
              <div className="ad-detalle-row"><strong>Cliente:</strong> {detallePedido.nombre} {detallePedido.apellido} ({detallePedido.telefono})</div>
              <div className="ad-detalle-row"><strong>Fecha:</strong> {fmtFecha(detallePedido.creado_en)} {fmtHora(detallePedido.creado_en)}</div>
              <div className="ad-detalle-row"><strong>Estado:</strong> {detallePedido.estado} · <strong>Pago:</strong> {detallePedido.metodo_pago || '—'}</div>
              {detallePedido.nota && <div className="ad-detalle-row"><strong>Nota para cocina:</strong> {detallePedido.nota}</div>}
              <table className="ad-table" style={{ marginTop: '10px' }}>
                <thead><tr><th>Producto</th><th>Cant.</th><th>P. unitario</th><th>Subtotal</th></tr></thead>
                <tbody>
                  {(detallePedido.productos || []).map(d => (
                    <tr key={d.id_detalle}>
                      <td>{d.nombre}</td>
                      <td>{d.cantidad}</td>
                      <td>${Number(d.precio_unitario).toFixed(2)}</td>
                      <td>${Number(d.subtotal).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ textAlign: 'right', marginTop: '10px' }}>
                <span className="ad-total-label" style={{ marginRight: '8px' }}>Total:</span>
                <span className="ad-total-val">${Number(detallePedido.total).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Admin
