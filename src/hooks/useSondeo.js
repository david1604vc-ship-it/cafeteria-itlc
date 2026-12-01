// =====================================================================
//  hooks/useSondeo.js — Actualizar datos automáticamente cada X segundos
// ---------------------------------------------------------------------
//  Las pantallas de cocina y caja necesitan ver los pedidos nuevos sin
//  que nadie recargue la página. La forma más sencilla es el "sondeo"
//  (polling): preguntar al servidor cada pocos segundos.
//
//  Uso:
//    const { cargando, error, actualizar } = useSondeo(cargarPedidos, 5000)
//
//  - Llama a la función en cuanto se abre la pantalla y luego cada `ms`.
//  - Si la pestaña está oculta, deja de preguntar (ahorra datos y batería)
//    y al volver a la pestaña actualiza de inmediato.
//  - `error` es true si la última consulta falló (p. ej. sin internet).
// =====================================================================

import { useEffect, useRef, useState, useCallback } from 'react'

export function useSondeo(funcion, ms = 5000) {
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  // Guardamos la función en una ref para usar siempre la versión más nueva
  // sin reiniciar el temporizador en cada render
  const fnRef = useRef(funcion)
  useEffect(() => { fnRef.current = funcion })

  const actualizar = useCallback(async () => {
    try {
      await fnRef.current()
      setError(false)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    let temporizador = null
    const iniciar = () => {
      clearInterval(temporizador)
      temporizador = setInterval(actualizar, ms)
    }
    const alCambiarVisibilidad = () => {
      if (document.hidden) {
        clearInterval(temporizador)
      } else {
        actualizar()
        iniciar()
      }
    }
    // Primera carga en cuanto se monta la pantalla (en el siguiente "tick")
    const primera = setTimeout(actualizar, 0)
    iniciar()
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    return () => {
      clearTimeout(primera)
      clearInterval(temporizador)
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
    }
  }, [actualizar, ms])

  return { cargando, error, actualizar }
}

// Reloj que se actualiza solo (para "hace 5 min" y la hora en pantalla)
export function useAhora(ms = 30000) {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return ahora
}
