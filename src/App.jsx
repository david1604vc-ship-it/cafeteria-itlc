// =====================================================================
//  App.jsx — Mapa de pantallas (rutas) de la aplicación
// ---------------------------------------------------------------------
//  React Router muestra un componente distinto según la URL:
//    /         → Login          /cocina → pantalla de cocina
//    /home     → Inicio cliente /caja   → pantalla de cajero
//    /admin    → Panel admin    ...
//
//  <RequiereRol roles={[...]}> protege una pantalla: si no hay sesión o el
//  rol no está en la lista, manda al usuario a donde le corresponde.
//  (Es solo para la navegación; la seguridad real la pone el backend.)
// =====================================================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Pedido from './pages/Pedido'
import Pago from './pages/Pago'
import PagoExitoso from './pages/PagoExitoso'
import MisPedidos from './pages/MisPedidos'
import RecuperarCuenta from './pages/RecuperarCuenta'
import VerificarCodigo from './pages/VerificarCodigo'
import RestablecerPassword from './pages/RestablecerPassword'
import PasswordActualizada from './pages/PasswordActualizada'
import Admin from './pages/Admin'
import Cocina from './pages/Cocina'
import Caja from './pages/Caja'
import { usuarioActual, rutaInicioPorRol } from './utils/sesion'

function RequiereRol({ roles, children }) {
  const usuario = usuarioActual()
  if (!usuario) return <Navigate to="/" replace />
  if (!roles.includes(usuario.rol)) {
    // Tiene sesión pero esta pantalla no es para su rol → a la suya
    return <Navigate to={rutaInicioPorRol(usuario.rol)} replace />
  }
  return children
}

// Pantallas del cliente (el administrador también puede verlas para revisar)
const CLIENTE = ['cliente', 'administrador']

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Públicas */}
        <Route path="/" element={<Login />} />
        <Route path="/recuperar-cuenta" element={<RecuperarCuenta />} />
        <Route path="/verificar-codigo" element={<VerificarCodigo />} />
        <Route path="/restablecer-password" element={<RestablecerPassword />} />
        <Route path="/password-actualizada" element={<PasswordActualizada />} />

        {/* Cliente */}
        <Route path="/home" element={<RequiereRol roles={CLIENTE}><Home /></RequiereRol>} />
        <Route path="/menu" element={<RequiereRol roles={CLIENTE}><Menu /></RequiereRol>} />
        <Route path="/pedido" element={<RequiereRol roles={CLIENTE}><Pedido /></RequiereRol>} />
        <Route path="/pago" element={<RequiereRol roles={CLIENTE}><Pago /></RequiereRol>} />
        <Route path="/pago-exitoso" element={<RequiereRol roles={CLIENTE}><PagoExitoso /></RequiereRol>} />
        <Route path="/mis-pedidos" element={<RequiereRol roles={CLIENTE}><MisPedidos /></RequiereRol>} />
        {/* Ruta vieja: ahora el estado del pedido se ve en "Mis pedidos" */}
        <Route path="/pedido-listo" element={<Navigate to="/mis-pedidos" replace />} />

        {/* Personal */}
        <Route path="/cocina" element={<RequiereRol roles={['cocina', 'administrador']}><Cocina /></RequiereRol>} />
        <Route path="/caja" element={<RequiereRol roles={['cajero', 'administrador']}><Caja /></RequiereRol>} />
        <Route path="/admin" element={<RequiereRol roles={['administrador']}><Admin /></RequiereRol>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
