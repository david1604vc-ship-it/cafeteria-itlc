// =====================================================================
//  pages/PagoExitoso.jsx — "¡Pedido confirmado!" (ruta /pago-exitoso)
// ---------------------------------------------------------------------
//  Se muestra justo después de confirmar. El pedido ya está en cocina;
//  todavía NO se ha pagado (se paga en caja al recoger).
//  Los datos vienen de ultimoPedido (CartContext), que guarda Pago.jsx.
// =====================================================================

import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import ClienteLayout from '../components/ClienteLayout'
import Icono from '../components/Icono'
import { useCart } from '../context/CartContext'
import { construirTicket } from '../utils/ticketEscPos'
import { imprimirBytes } from '../utils/imprimirBluetooth'
import { dinero, ETIQUETA_METODO } from '../utils/formato'
import './Pago.css'

export default function PagoExitoso() {
  const navigate = useNavigate()
  const { ultimoPedido } = useCart()
  const [imprimiendo, setImprimiendo] = useState(false)

  // Si se entra directo (sin acabar de pedir), mostrar el estado de los pedidos
  if (!ultimoPedido) return <Navigate to="/mis-pedidos" replace />

  const imprimir = async () => {
    if (imprimiendo) return
    setImprimiendo(true)
    try {
      await imprimirBytes(construirTicket({
        folio: ultimoPedido.folio,
        fecha: ultimoPedido.fecha,
        hora: ultimoPedido.hora,
        metodo: ETIQUETA_METODO[ultimoPedido.metodo] || ultimoPedido.metodo,
        nota: ultimoPedido.nota,
        items: ultimoPedido.items || [],
        total: ultimoPedido.total,
      }))
      alert('Ticket enviado a la impresora.')
    } catch (err) {
      alert(err.message)
    } finally {
      setImprimiendo(false)
    }
  }

  return (
    <ClienteLayout activo="pedidos">
      <section className="cl-tarjeta cf">
        <div className="cf-icono"><Icono nombre="check" tamano={38} grosor={2.6} /></div>
        <h1>¡Pedido confirmado!</h1>
        <p>Ya está en cocina. Cuando esté listo, pasa a caja con tu folio para pagar y recogerlo.</p>

        <div className="cf-folio">
          <small>Tu folio</small>
          <strong>{ultimoPedido.folio}</strong>
          <span>{dinero(ultimoPedido.total)} · Pago en caja: {ETIQUETA_METODO[ultimoPedido.metodo] || 'Efectivo'}</span>
        </div>

        <div className="cf-acciones">
          <button type="button" className="cl-btn cl-btn-primario cl-btn-grande" onClick={() => navigate('/mis-pedidos')}>
            Ver el estado de mi pedido <Icono nombre="flechaDer" tamano={18} />
          </button>
          <div className="cf-acciones-fila">
            <button type="button" className="cl-btn cl-btn-secundario" onClick={() => navigate('/menu')}>Pedir algo más</button>
            <button type="button" className="cl-btn cl-btn-secundario" onClick={imprimir} disabled={imprimiendo}>
              <Icono nombre="impresora" tamano={18} /> {imprimiendo ? 'Imprimiendo…' : 'Imprimir ticket'}
            </button>
          </div>
        </div>
      </section>
    </ClienteLayout>
  )
}
