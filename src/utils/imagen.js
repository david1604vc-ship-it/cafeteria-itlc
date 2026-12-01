// =====================================================================
//  utils/imagen.js — Reducir una foto ANTES de subirla
// ---------------------------------------------------------------------
//  Una foto de celular pesa 3–8 MB y mide 4000 px. Para el menú basta
//  con 1200 px. Reducirla en el navegador hace que:
//    - suba rápido aunque la señal sea mala
//    - el servidor guarde poco (≈100–250 KB por foto)
//    - el menú cargue rápido para los clientes
//
//  Se dibuja la foto en un <canvas> más pequeño y se exporta como JPG.
// =====================================================================

const LADO_MAXIMO = 1200
const CALIDAD = 0.82

export async function reducirImagen(archivo, ladoMaximo = LADO_MAXIMO) {
  if (!archivo.type.startsWith('image/')) throw new Error('El archivo no es una imagen')

  // createImageBitmap respeta la orientación EXIF (fotos de celular giradas)
  const bitmap = await createImageBitmap(archivo, { imageOrientation: 'from-image' })
  const escala = Math.min(1, ladoMaximo / Math.max(bitmap.width, bitmap.height))
  const ancho = Math.round(bitmap.width * escala)
  const alto = Math.round(bitmap.height * escala)

  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'            // fondo blanco por si la imagen es PNG transparente
  ctx.fillRect(0, 0, ancho, alto)
  ctx.drawImage(bitmap, 0, 0, ancho, alto)
  bitmap.close?.()

  const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', CALIDAD))
  if (!blob) throw new Error('No se pudo procesar la imagen')
  return blob
}
