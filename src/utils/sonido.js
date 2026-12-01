// =====================================================================
//  utils/sonido.js — "Ding" de aviso cuando llega un pedido nuevo
// ---------------------------------------------------------------------
//  Usa la Web Audio API del navegador: genera el tono en el momento, así
//  no hace falta ningún archivo de audio.
//
//  Los navegadores NO dejan reproducir sonido hasta que el usuario toca
//  la página al menos una vez. Por eso la cocina tiene un botón
//  "Activar sonido": ese toque desbloquea el audio.
// =====================================================================

let ctx = null

// Se llama desde un clic del usuario para desbloquear el audio
export function activarAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return false
  if (!ctx) ctx = new AudioCtx()
  if (ctx.state === 'suspended') ctx.resume()
  return true
}

// Dos tonos cortos ascendentes ("din-don")
export function sonarAviso() {
  if (!ctx || ctx.state !== 'running') return
  const t0 = ctx.currentTime
  ;[[880, 0], [1320, 0.18]].forEach(([frecuencia, retraso]) => {
    const osc = ctx.createOscillator()
    const vol = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = frecuencia
    vol.gain.setValueAtTime(0.0001, t0 + retraso)
    vol.gain.exponentialRampToValueAtTime(0.35, t0 + retraso + 0.02)
    vol.gain.exponentialRampToValueAtTime(0.0001, t0 + retraso + 0.35)
    osc.connect(vol).connect(ctx.destination)
    osc.start(t0 + retraso)
    osc.stop(t0 + retraso + 0.4)
  })
}
