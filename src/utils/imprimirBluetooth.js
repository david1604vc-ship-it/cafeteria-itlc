// Impresión directa ESC/POS por Bluetooth usando Web Bluetooth API.
// Requiere Chrome o Edge en escritorio (Windows/Android) y que la impresora
// sea Bluetooth de baja energía (BLE). La página debe servirse por HTTPS.
// Nota: si la impresora es Bluetooth Clásico (SPP) no aparecerá en el
// selector del navegador; en ese caso hay que usar un programa auxiliar.

const SERVICIOS_CANDIDATOS = [
  '0000ff00-0000-1000-8000-00805f9b34fb', // muy común (característica FF02)
  '0000ffe0-0000-1000-8000-00805f9b34fb', // módulos HC-08 / JNHuaMao
  '000018f0-0000-1000-8000-00805f9b34fb', // característica 2AF1
  '0000ae00-0000-1000-8000-00805f9b34fb', // impresoras "XPPM"
  '49535343-fe7d-4ae5-8fa9-9fafd205e455', // UART genérico (DFRobot)
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2', // variedad de mini impresoras
  '6e400001-b5a3-f393-e0a9-e50e24dcca9e', // Nordic UART
]

let dispositivo = null
let caracteristica = null

function soportaBluetooth() {
  return typeof navigator !== 'undefined' && !!navigator.bluetooth
}

export function impresoraConectada() {
  return !!(caracteristica && dispositivo?.gatt?.connected)
}

export function desconexionSoportada() {
  return soportaBluetooth()
}

function reiniciar() {
  caracteristica = null
  dispositivo = null
}

async function buscarCaracteristicaEscritura() {
  for (const servicioUuid of SERVICIOS_CANDIDATOS) {
    let servicio
    try {
      servicio = await dispositivo.gatt.getPrimaryService(servicioUuid)
    } catch {
      continue // la impresora no expone este servicio
    }
    const caracteristicas = await servicio.getCharacteristics()
    const escribible = caracteristicas.find(
      c => c.properties.write || c.properties.writeWithoutResponse
    )
    if (escribible) return escribible
  }
  return null
}

async function conectar() {
  if (impresoraConectada()) return

  if (!soportaBluetooth()) {
    throw new Error(
      'Este navegador no soporta impresión Bluetooth directo. ' +
      'Usa Chrome o Edge en la computadora de caja.'
    )
  }

  try {
    dispositivo = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: SERVICIOS_CANDIDATOS,
    })
  } catch (err) {
    reiniciar()
    if (err.name === 'NotFoundError') {
      throw new Error(
        'No se seleccionó ninguna impresora. Si tu impresora no aparece en la ' +
        'lista, es Bluetooth Clásico (SPP) y no se puede conectar desde el ' +
        'navegador; verifícalo e intenta emparejarla con Chrome.',
        { cause: err }
      )
    }
    throw new Error('No se pudo abrir el selector de Bluetooth: ' + err.message, { cause: err })
  }

  dispositivo.addEventListener('gattserverdisconnected', reiniciar)

  try {
    await dispositivo.gatt.connect()
  } catch (err) {
    reiniciar()
    throw new Error('La impresora rechazó la conexión: ' + err.message, { cause: err })
  }

  caracteristica = await buscarCaracteristicaEscritura()
  if (!caracteristica) {
    const nombre = dispositivo.name || 'la impresora'
    reiniciar()
    throw new Error(
      `Se conectó a ${nombre} pero no expone un canal de escritura compatible ` +
      'con impresión (no parece una impresora térmica BLE).'
    )
  }
}

// Enviar en fragmentos de 20 bytes: es el tamaño de paquete BLE mínimo
// garantizado. Fragmentos más grandes (180) provocan que muchas impresoras
// térmicas descarten silenciosamente los datos y salga el papel en blanco.
const TAMANO_FRAGMENTO = 20
const PAUSA_MS = 15
// Tiempo de asentamiento tras conectar: si se empieza a imprimir de inmediato,
// la impresora aún no tiene listo el receptor y pierde los primeros bytes.
const ASENTAMIENTO_MS = 150

function esperar(ms) {
  return new Promise(res => setTimeout(res, ms))
}

async function enviarFragmento(fragmento) {
  if (caracteristica.properties.write) {
    // write = con confirmación (el receptor acusa el recibo de cada paquete).
    // Es más lento pero garantiza que no se pierdan datos.
    await caracteristica.writeValue(fragmento)
  } else {
    await caracteristica.writeValueWithoutResponse(fragmento)
  }
}

async function enviarBytes(bytes) {
  await esperar(ASENTAMIENTO_MS)
  for (let i = 0; i < bytes.length; i += TAMANO_FRAGMENTO) {
    const fragmento = bytes.subarray(i, i + TAMANO_FRAGMENTO)
    await enviarFragmento(fragmento)
    await esperar(PAUSA_MS)
  }
  // Pausa final para que la impresora termine de procesar antes de cortar.
  await esperar(300)
}

/**
 * Imprime el ticket. `bytes` debe venir de construirTicket().
 * Si no hay impresora emparejada, abre el selector de Bluetooth
 * (hay que elegir la impresora la primera vez; Chrome la recuerda).
 */
export async function imprimirBytes(bytes) {
  try {
    await conectar()
    await enviarBytes(bytes)
  } catch (err) {
    // Si la conexión se cayó a mitad de envío, permitir reconectar luego.
    if (dispositivo && !dispositivo.gatt?.connected) reiniciar()
    if (err instanceof Error) throw err
    throw new Error(String(err), { cause: err })
  }
}
