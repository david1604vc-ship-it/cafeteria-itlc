import axios from 'axios'
import { resolverDemo } from '../demo/demoApi'
import { cerrarSesion } from '../utils/sesion'

// Normaliza la URL de la API: agrega /api si falta y quita slashes sobrantes
const raw = (import.meta.env.VITE_API_URL || 'https://7cqf48gr-4000.usw3.devtunnels.ms/api').replace(/\/+$/, '')
const baseURL = raw.endsWith('/api') ? raw : `${raw}/api`

// Convierte una ruta del servidor ("/api/uploads/...") en una dirección
// completa. En producción el frontend y la API están en el mismo dominio y
// no cambia nada; en desarrollo la API está en otro puerto/dominio.
export function urlRecurso(ruta) {
  if (!ruta || !ruta.startsWith('/api/') || !/^https?:\/\//.test(baseURL)) return ruta
  return new URL(baseURL).origin + ruta
}

const api = axios.create({
  baseURL
})

// Agrega el token automáticamente a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// MODO DEMO DE EMERGENCIA ---------------------------------------------------
// Si el backend no responde (fallo de red o error 5xx), responde
// con datos locales para que la app siga funcionando (p. ej. durante una
// presentación). El backend real se usa siempre que sí conteste.
//
// IMPORTANTE: SOLO se activa con VITE_DEMO=true. En producción debe quedar apagado:
// si no, cuando el servidor falla el cliente vería "Pedido creado" con un
// folio inventado y el pedido nunca llegaría a la cafetería.
const MODO_DEMO = import.meta.env.VITE_DEMO === 'true'

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (!MODO_DEMO) return Promise.reject(error)
    const config = error.config
    const status = error.response?.status
    // Con token demo, cualquier rechazo del backend real (401/403 incluso) activa
    // el modo demo: ese token jamás será válido en el backend real.
    const esTokenDemo = String(config?.headers?.Authorization || localStorage.getItem('token') || '').includes('token-demo')
    const caidaApi = !error.response || status >= 500 || ((status === 401 || status === 403) && esTokenDemo)
    if (!config || config.__demo || !caidaApi) return Promise.reject(error)
    const respuesta = resolverDemo(config.method, config.url, config.data)
    if (respuesta == null) return Promise.reject(error)
    console.info(`[MODO DEMO] API no disponible (${String(config.method).toUpperCase()} ${config.url}) — usando datos locales.`)
    config.__demo = true
    return Promise.resolve({
      data: respuesta,
      status: 200,
      statusText: 'DEMO',
      headers: {},
      config,
    })
  }
)

// SESIÓN EXPIRADA ------------------------------------------------------------
// Si el backend rechaza el token (expiró a las 8 h o es inválido), se cierra la
// sesión y se regresa al login con un aviso, en vez de dejar pantallas rotas.
// Las rutas /auth/* se excluyen: ahí un 401 es "contraseña incorrecta".
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status
    const url = String(error.config?.url || '')
    const habiaSesion = Boolean(localStorage.getItem('token'))
    if ((status === 401 || status === 403) && habiaSesion && !url.startsWith('/auth/')) {
      const mensaje = String(error.response?.data?.mensaje || '')
      // 403 "Acceso denegado" = sin permiso de admin, no es sesión vencida
      if (status === 401 || mensaje === 'Token inválido') {
        cerrarSesion('expirada')
      }
    }
    return Promise.reject(error)
  }
)

export default api
