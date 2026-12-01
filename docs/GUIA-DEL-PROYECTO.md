# Guía del proyecto — Cafetería 2 ITLC

Esta guía explica **cómo funciona todo el sistema**, de principio a fin: qué hace cada carpeta, cómo viaja la información, qué puede hacer cada tipo de usuario y cómo instalar, configurar y subir el proyecto.

---

## Índice

1. [La idea general](#1-la-idea-general)
2. [Los dos proyectos y sus carpetas](#2-los-dos-proyectos-y-sus-carpetas)
3. [Cómo viaja una petición (ejemplo completo)](#3-cómo-viaja-una-petición-ejemplo-completo)
4. [Usuarios y roles](#4-usuarios-y-roles)
5. [El ciclo de vida de un pedido](#5-el-ciclo-de-vida-de-un-pedido)
6. [La base de datos](#6-la-base-de-datos)
7. [Usuarios de la base de datos (root vs. usuario propio)](#7-usuarios-de-la-base-de-datos-root-vs-usuario-propio)
8. [Cómo agregar productos desde el Administrador](#8-cómo-agregar-productos-desde-el-administrador)
9. [Twilio: mensajes de recuperación de contraseña](#9-twilio-mensajes-de-recuperación-de-contraseña)
10. [Correr el proyecto en tu computadora](#10-correr-el-proyecto-en-tu-computadora)
11. [Subir el proyecto a E-nova](#11-subir-el-proyecto-a-e-nova)
12. [Pruebas](#12-pruebas)
13. [Problemas comunes](#13-problemas-comunes)

---

## 1. La idea general

El sistema tiene **tres piezas** que hablan entre sí:

```
 ┌───────────────────────┐   peticiones HTTP    ┌────────────────────────┐   consultas SQL   ┌──────────────┐
 │  FRONTEND (React)     │  ─────────────────►  │  BACKEND (Node/Express)│  ───────────────► │  BASE DE     │
 │  cafeteria-itlc       │  ◄─────────────────  │  cafeteria-backend     │  ◄─────────────── │  DATOS       │
 │  Lo que ve el usuario │   respuestas JSON    │  Reglas y seguridad    │                   │  (MariaDB)   │
 └───────────────────────┘                      └───────────┬────────────┘                   └──────────────┘
                                                            │ código de recuperación
                                                            ▼
                                                      ┌───────────┐
                                                      │  Twilio   │ ──► SMS al celular
                                                      └───────────┘
```

- **Frontend**: las pantallas (login, menú, carrito, cocina, caja, administrador). Corre en el navegador.
  Nunca toca la base de datos directamente: siempre le pide las cosas al backend.
- **Backend**: recibe las peticiones (por ejemplo, "crea este pedido"), revisa quién la hace y si tiene permiso,
  consulta o modifica la base de datos y responde. **Toda la seguridad vive aquí.**
- **Base de datos**: guarda usuarios, productos, pedidos y pagos.

> **¿Por qué la seguridad va en el backend y no en el frontend?**
> Todo lo que corre en el navegador se puede modificar (cualquiera puede abrir las herramientas de desarrollador).
> El frontend esconde botones según el rol solo por comodidad; quien **de verdad** decide si algo se permite es el backend.

---

## 2. Los dos proyectos y sus carpetas

### Backend — `cafeteria-backend/`

```
cafeteria-backend/
├── .env                      ← contraseñas y configuración (NO se sube a GitHub)
├── .env.example              ← plantilla del .env con explicación de cada variable
├── package.json              ← dependencias y comandos (npm start, npm test…)
├── src/
│   ├── index.js              ← arranca el servidor: seguridad, CORS, límites, rutas
│   ├── db.js                 ← conexión a la base de datos (pool de conexiones)
│   ├── middleware/
│   │   └── auth.js           ← ¿quién eres? (token) y ¿tu rol puede hacer esto?
│   ├── routes/               ← qué URL existe y quién puede usarla
│   │   ├── auth.js           ← /api/auth/...      login, registro, recuperar
│   │   ├── menu.js           ← /api/menu/...      categorías y productos
│   │   ├── pedidos.js        ← /api/pedidos/...   pedidos, cocina, caja
│   │   └── usuarios.js       ← /api/usuarios/...  administración de usuarios
│   ├── controllers/          ← lo que hace cada URL (la lógica)
│   │   ├── authController.js
│   │   ├── menuController.js
│   │   └── pedidoController.js
│   └── services/
│       └── mensajes.js       ← envío del código por SMS/WhatsApp (Twilio)
├── db/
│   ├── dump.sql              ← crea la base desde cero (tablas + datos iniciales)
│   ├── crear-usuario-bd.sql  ← crea el usuario propio "cafeteria_app"
│   ├── migraciones/
│   │   └── 002_roles_cocina_cajero.sql  ← agrega roles y columnas nuevas
│   └── semillas/
│       ├── usuarios_prueba.sql          ← un usuario de cada rol
│       └── productos_prueba.sql         ← catálogo simulado (39 productos)
├── scripts/                  ← utilidades para mover la base entre servidores
└── test/
    └── validaciones.test.js  ← pruebas automáticas (npm test)
```

**Ruta → Middleware → Controlador**: así se lee cualquier archivo de `routes/`:

```js
router.put('/:id/cobrar', permitirRoles('cajero', 'administrador'), c.cobrarPedido)
//          URL           quién puede (middleware)                  qué se hace (controlador)
```

### Frontend — `cafeteria-itlc/`

```
cafeteria-itlc/
├── .env.local / .env.production  ← a qué backend se conecta (VITE_API_URL)
├── src/
│   ├── main.jsx              ← punto de entrada: monta <App/> dentro del carrito global
│   ├── App.jsx               ← mapa de pantallas (rutas) y quién puede ver cada una
│   ├── api/axios.js          ← cliente HTTP: agrega el token, detecta sesión vencida
│   ├── context/CartContext.jsx  ← carrito del cliente (compartido entre pantallas)
│   ├── utils/
│   │   ├── sesion.js         ← leer usuario, cerrar sesión, pantalla inicial por rol
│   │   ├── formato.js        ← $1,234.50, "hace 5 min", nombres de estados
│   │   ├── sonido.js         ← "ding" de pedido nuevo en cocina
│   │   ├── ticketEscPos.js   ← arma el ticket para impresora térmica
│   │   └── imprimirBluetooth.js ← manda el ticket a la impresora Bluetooth
│   ├── hooks/
│   │   └── useSondeo.js      ← actualiza datos cada X segundos (cocina y caja)
│   ├── components/
│   │   ├── PersonalLayout.*  ← marco de las pantallas de cocina y caja
│   │   ├── ClienteSidebar.jsx ← menú de las pantallas del cliente
│   │   └── BarraInferior.*   ← barra de navegación inferior en celular
│   ├── pages/                ← una pantalla por archivo (.jsx + su .css)
│   │   ├── Login, Home, Menu, Pedido, Pago, PagoExitoso…   ← cliente
│   │   ├── Cocina.jsx        ← pantalla de cocina
│   │   ├── Caja.jsx          ← pantalla de cajero
│   │   └── Admin.jsx         ← panel de administrador
│   └── demo/demoApi.js       ← datos falsos para presentaciones (solo con VITE_DEMO=true)
└── docs/
    └── GUIA-DEL-PROYECTO.md  ← este archivo
```

---

## 3. Cómo viaja una petición (ejemplo completo)

**Ejemplo: el cocinero marca un pedido como "listo".**

1. **Frontend** (`Cocina.jsx`): el cocinero toca *"Marcar como listo"*. Se ejecuta:
   ```js
   api.put(`/pedidos/${pedido.id_pedido}/estado`, { estado: 'listo' })
   ```
2. **`api/axios.js`** agrega automáticamente el header `Authorization: Bearer <token>`.
   El token se guardó en `localStorage` cuando el cocinero inició sesión.
3. **Backend `index.js`**: la petición pasa por helmet (cabeceras de seguridad), CORS (¿viene de un dominio permitido?),
   el límite de peticiones y llega a `routes/pedidos.js`.
4. **`verificarToken`** (`middleware/auth.js`): revisa que el token sea auténtico y no haya vencido.
   Si está bien, guarda en `req.usuario` quién es: `{ id_usuario: 2, id_rol: 3, rol: 'cocina' }`.
5. **`permitirRoles('cocina', 'cajero', 'administrador')`**: el rol "cocina" está en la lista → sigue.
6. **`actualizarEstado`** (`pedidoController.js`):
   - Lee el pedido de la base: está en `preparando`.
   - Revisa `TRANSICIONES.cocina.preparando` → `['listo']` → la cocina sí puede hacer ese cambio.
   - Ejecuta `UPDATE pedidos SET estado = 'listo' …`.
   - Responde `{ mensaje: 'Pedido listo.' }`.
7. **Frontend**: muestra el aviso, recarga la lista y el pedido desaparece de la cocina.
   En la caja (que se actualiza sola cada 5 segundos) aparece como **"Listo para entregar"**.

**¿Y el token?** Al iniciar sesión el backend crea un **JWT** (JSON Web Token): un texto firmado con `JWT_SECRET` que dice
"este es el usuario 2, rol cocina, vence en 8 horas". Nadie puede modificarlo sin conocer el secreto, por eso el backend
puede confiar en él sin consultar la base en cada petición.

---

## 4. Usuarios y roles

Hay **4 roles**. Cada uno entra a su propia pantalla al iniciar sesión:

| Rol | Pantalla | Qué puede hacer |
|---|---|---|
| **Cliente** | `/home` | Ver el menú, armar su carrito, hacer pedidos, elegir cómo pagar y seguir su pedido en **Mis pedidos** |
| **Cocina** | `/cocina` | Ver **solo** los pedidos por preparar (sin precios) y pasarlos a *preparando* → *listo* |
| **Cajero** | `/caja` | Cobrar, entregar, cancelar, vender en mostrador, imprimir tickets y ver el corte del día |
| **Administrador** | `/admin` | Todo: usuarios y roles, productos, historial. También puede abrir cocina y caja |

### Permisos exactos (los aplica el backend)

| Acción | Cliente | Cocina | Cajero | Admin |
|---|:-:|:-:|:-:|:-:|
| Hacer pedido desde la app | ✅ | ❌ | ❌ | ✅ |
| Ver pedidos de cocina | ❌ | ✅ | ❌ | ✅ |
| pendiente → preparando → listo | ❌ | ✅ | ❌ | ✅ |
| Ver pedidos de caja / corte | ❌ | ❌ | ✅ | ✅ |
| Cobrar un pedido | ❌ | ❌ | ✅ | ✅ |
| listo → entregado (solo si está pagado) | ❌ | ❌ | ✅ | ✅ |
| Cancelar un pedido no entregado | ❌ | ❌ | ✅ | ✅ |
| Venta en mostrador | ❌ | ❌ | ✅ | ✅ |
| Crear usuarios / cambiar roles | ❌ | ❌ | ❌ | ✅ |
| Agregar / editar productos | ❌ | ❌ | ❌ | ✅ |

### Cómo crear la cuenta de un cocinero o cajero

1. Entra como administrador → **Usuarios** → **+ Nuevo usuario**.
2. Elige el rol (Cocina o Cajero), escribe nombre, apellido, teléfono y una contraseña inicial.
3. Esa persona entra en el login con **su teléfono y esa contraseña**.

También puedes cambiar el rol de alguien existente con el selector de la columna **Rol**.
El cambio aplica la próxima vez que esa persona inicie sesión.

> **Desactivar es mejor que eliminar.** Un usuario con pedidos no se puede eliminar (se perdería el historial).
> Desactívalo con ⏸️ y ya no podrá entrar.

### Usuarios de prueba

Vienen en `db/semillas/usuarios_prueba.sql`:

| Rol | Teléfono |
|---|---|
| Administrador | 5500000000 |
| Cocina | 5500000001 |
| Cajero | 5500000002 |
| Cliente | 5500000003 |

Las **contraseñas no se escriben aquí** porque el repositorio de GitHub es público: están en
`cafeteria-backend/db/semillas/CREDENCIALES-PRUEBA.local.md`, un archivo que solo existe en tu computadora.

⚠️ **Cambia la contraseña del administrador en el servidor real**, y desactiva o cambia la contraseña de los usuarios
de prueba cuando termines de probar.

---

## 5. El ciclo de vida de un pedido

```
            ┌────────────┐  cocina   ┌─────────────┐  cocina   ┌─────────┐  cajero   ┌────────────┐
 Cliente ──►│ pendiente  │ ────────► │ preparando  │ ────────► │  listo  │ ────────► │ entregado  │
 (app)      │  (Nuevo)   │           │             │           │         │ (si está  │            │
 Cajero ───►└─────┬──────┘           └──────┬──────┘           └────┬────┘  pagado)  └────────────┘
 (mostrador)      │ cajero                  │ cajero                │ cajero
                  └─────────────────────────┴───────────────────────┴──────────► cancelado
```

El **pago** se guarda aparte (tabla `pagos`) y tiene su propio estado:

| Estado del pago | Significa |
|---|---|
| `pendiente` | Aún no se cobra (todos los pedidos de la app empiezan así) |
| `pagado` | El cajero lo cobró; se guarda método, monto recibido, quién y cuándo |
| `cancelado` | El pedido se canceló antes de cobrarse |
| `reembolso` | El pedido se canceló **ya cobrado**: hay que devolver el dinero |

**Pedidos de la app vs. de mostrador**

- *App*: el cliente pide desde su celular → llega a cocina y a caja como **"Por cobrar"**. Paga al recoger.
- *Mostrador*: el cajero arma el pedido en **Nueva venta**, cobra en ese momento y el pedido se va a cocina
  con el nombre del cliente para llamarlo.

**El folio** (`#0001`, `#0002`…) sale del número de pedido, así que nunca se repite.

---

## 6. La base de datos

| Tabla | Qué guarda |
|---|---|
| `roles` | Los 4 roles (1 administrador, 2 cliente, 3 cocina, 4 cajero) |
| `usuarios` | Nombre, teléfono (es el usuario), contraseña **cifrada**, rol, activo, intentos fallidos |
| `recuperacion_contrasena` | Códigos de 6 dígitos para recuperar contraseña (vencen en 5 min) |
| `categorias` | Comida, Bebidas, Postres, Otros, Promociones |
| `productos` | Nombre, precio, unidad, subcategoría, disponible |
| `promociones` | Las tarjetas de promociones del inicio |
| `pedidos` | Folio, quién lo hizo, total, nota, estado, origen (app/mostrador), nombre del cliente |
| `pedido_detalle` | Qué productos lleva cada pedido, cuántos y a qué precio (el precio de ese momento) |
| `pagos` | Método, monto, estado del pago, quién cobró y cuándo |

**Contraseñas**: nunca se guardan tal cual. Se guarda un *hash* bcrypt (por ejemplo `$2b$12$I1Qj7O…`).
Al iniciar sesión, bcrypt compara lo que escribiste con el hash. Ni el administrador puede ver una contraseña.

**Precios**: el backend **siempre** toma el precio de la base de datos, nunca el que manda el navegador.
Así nadie puede alterar el precio desde su celular.

### Orden de los scripts SQL

Para una base **nueva**:
1. `db/dump.sql` — crea todo
2. `db/migraciones/002_roles_cocina_cajero.sql` — roles y columnas nuevas
3. `db/semillas/usuarios_prueba.sql` — usuarios de prueba (opcional)
4. `db/semillas/productos_prueba.sql` — productos de prueba (opcional)

Para una base que **ya existe** (como la de E-nova): solo los pasos 2, 3 y 4.
Todos se pueden ejecutar más de una vez sin duplicar nada.

---

## 7. Usuarios de la base de datos (root vs. usuario propio)

Hay **dos tipos de usuarios distintos**; es fácil confundirlos:

| | Usuarios **de la app** | Usuarios **de la base de datos** |
|---|---|---|
| Dónde viven | Tabla `usuarios` | Dentro de MariaDB |
| Quién los usa | Personas (clientes, cocina, caja, admin) | El backend para conectarse |
| Ejemplo | Admin ITLC, teléfono 5500000000 | `root`, `cafeteria_app` |
| Dónde se configuran | Panel de administrador | `.env` del backend (`DB_USER`, `DB_PASSWORD`) |

**`root`** es el superusuario de MariaDB: puede borrar cualquier base, crear usuarios, etc.
Antes el backend se conectaba como `root`. Si alguien encontrara una falla en el backend, tendría todo ese poder.

Ahora el backend usa **`cafeteria_app`**, que **solo** puede leer y escribir datos en `cafeteria_itlc`
(no puede borrar tablas ni tocar otras bases). Esto se llama *principio de mínimo privilegio*.

### En tu computadora (XAMPP) — ya está hecho

- Usuario `cafeteria_app` creado con `db/crear-usuario-bd.sql`.
- Su contraseña (larga y aleatoria) ya está en `cafeteria-backend/.env`.
- ⚠️ El `root` de XAMPP **no tiene contraseña** (así viene de fábrica). Para un equipo de desarrollo es normal,
  pero si la computadora está en una red compartida, ponle contraseña desde phpMyAdmin → Cuentas de usuario → root → Cambiar contraseña
  (y luego actualiza `C:\xampp\phpMyAdmin\config.inc.php`).

### En E-nova (hosting)

En los hostings normalmente **no puedes usar `GRANT`**; el usuario se crea desde el panel:

1. Panel de E-nova (cPanel) → **Bases de datos MySQL**.
2. **Agregar nuevo usuario** → nombre (p. ej. `cafeteria_app`) y una contraseña segura.
3. **Agregar usuario a la base de datos** → elige tu base y el usuario → marca solo
   **SELECT, INSERT, UPDATE, DELETE** → Guardar.
4. En el `.env` del backend en E-nova:
   ```
   DB_USER=<usuario completo, en cPanel suele llevar prefijo: cuenta_cafeteria_app>
   DB_PASSWORD=<la contraseña>
   ```

---

## 8. Cómo agregar productos desde el Administrador

### Cargar el catálogo de prueba de una vez

Ejecuta `db/semillas/productos_prueba.sql` en phpMyAdmin (pestaña SQL). Agrega 39 productos realistas
(sándwiches, tortas, tacos, cafés, frappés, jugos, postres, botanas…). Si alguno ya existe por nombre, no se duplica.

### Agregar un producto a mano

1. Inicia sesión como administrador → **Productos** → **+ Nuevo producto**.
2. Llena el formulario:

| Campo | Obligatorio | Ejemplo | Para qué sirve |
|---|:-:|---|---|
| Categoría | ✅ | Bebidas | En qué pestaña del menú aparece |
| Precio | ✅ | 38.00 | Lo que se cobra (el backend siempre usa este) |
| Nombre | ✅ | Latte | Lo que ven cliente, cocina y caja |
| Descripción | | Espresso con leche vaporizada | Se muestra en la tarjeta del menú |
| Unidad | | 1 vaso | Aparece junto al nombre ("1 vaso", "3 piezas") |
| Subcategoría | | cafe | Agrupa productos dentro de la categoría (filtros del menú) |
| Foto del producto | | Botón **Subir foto** | La foto de la tarjeta. Sin foto se muestra el ícono de su categoría |
| Estado | | Disponible | "Oculto" lo quita del menú sin borrarlo |

3. **Crear producto**. Aparece de inmediato en el menú del cliente y en *Nueva venta* del cajero.

### Fotos de los productos

1. En el formulario del producto toca **Subir foto** (en el celular puedes tomarla con la cámara).
2. La app **reduce la foto automáticamente** antes de subirla (máximo 1200 px, ~150–250 KB),
   así sube rápido y el menú carga rápido.
3. Verás la vista previa. **Guardar cambios** la sube al servidor.
4. **Cambiar foto** reemplaza la anterior (la vieja se borra del servidor); **Quitar** vuelve al ícono.

Consejos para que se vean profesionales: foto horizontal, con buena luz, el platillo al centro y fondo limpio.
Las tarjetas recortan la foto en proporción 4:3.

Las fotos se guardan en el servidor, en `api-src/uploads/productos/`. **Al actualizar el backend no borres
esa carpeta** (los `.zip` de actualización no la incluyen, así que extraerlos no la toca).

**Fotos de ejemplo para pruebas:** en la carpeta `fotos-ejemplo-productos` de tu usuario de Windows hay una foto
por producto (de Wikimedia Commons, licencias libres; los créditos están en `CREDITOS.txt`). Para el negocio real
conviene reemplazarlas por fotos propias.

### Editar, ocultar o reactivar

- ✏️ **Editar**: cambia precio, nombre, etc. Los pedidos anteriores conservan el precio con el que se vendieron.
- **Ocultar** (🗑️): el producto deja de aparecer en el menú, pero no se borra (los pedidos viejos lo siguen mostrando).
  Para volver a mostrarlo, edítalo y cambia *Estado* a *Disponible*.

### Ideas para simular un menú realista
- Combos con precio especial (categoría Comida, subcategoría `combos`).
- Productos de temporada que ocultas y reactivas.
- Usa precios distintos para comprobar que el corte de caja suma bien.

---

## 9. Twilio: mensajes de recuperación de contraseña

Cuando alguien toca *"¿Olvidaste tu contraseña?"*, el backend genera un código de 6 dígitos, lo guarda en
`recuperacion_contrasena` (vence en 5 min) y se lo manda por **SMS** usando Twilio (`src/services/mensajes.js`).

### Estado actual de tu cuenta (revisado el 1 de diciembre de 2026)

- Cuenta **Trial** (de prueba), saldo ≈ **4.35 USD**.
- Tienes un número de Twilio de EE. UU. que **sí puede mandar SMS** (`TWILIO_PHONE` en el `.env`).
- **No hay ningún número verificado** → por eso no llegaba nada. Además, los WhatsApp fallaban porque el sandbox
  exige que cada usuario mande "join …" primero y tiene límite de mensajes al día.

Se cambió el envío a **SMS** (`TWILIO_CANAL=sms`), que es lo más confiable para hoy.

### Pasos para que funcione YA (cuenta Trial)

1. Entra a **console.twilio.com** con tu cuenta.
2. **Verifica los teléfonos que usarás en la demo**:
   *Phone Numbers → Manage → Verified Caller IDs → Add a new Caller ID* →
   escribe el número con lada `+52 1234567890` → Twilio te manda un código → escríbelo.
   Repite con cada celular de prueba. (En Trial **solo** se puede mandar a números verificados.)
3. **Permite enviar a México**:
   *Messaging → Settings → Geo permissions* → busca **Mexico** → actívalo → **Save**.
4. Revisa el `.env` del backend:
   ```
   TWILIO_CANAL=sms
   TWILIO_PHONE=+1XXXXXXXXXX     ← tu número de Twilio (ya está)
   RECUPERACION_MODO_PRUEBA=false
   ```
5. Reinicia el backend y prueba *"¿Olvidaste tu contraseña?"* con un número verificado.

Los SMS de una cuenta Trial llegan con el texto *"Sent from your Twilio trial account"*. Es normal.
Cada SMS a México cuesta unos centavos de dólar; con el saldo actual alcanza para la demo.

### Para que funcione con CUALQUIER número (producción)

*Console → Upgrade* (pide tarjeta; el mínimo suele ser ≈ 20 USD de saldo). Con la cuenta activada ya no hace
falta verificar números ni aparece el texto de "trial". No hay que cambiar nada del código.

### Probar sin gastar saldo (solo en tu computadora)

En el `.env` pon `RECUPERACION_MODO_PRUEBA=true`. El backend **no manda nada** y escribe el código en su consola:
```
[MODO PRUEBA] Código para ***0003: 482913 (no se envió ningún mensaje)
```
No funciona si `NODE_ENV=production` (para que nunca se active por error en el servidor).

### Si prefieres WhatsApp

`TWILIO_CANAL=whatsapp` y `TWILIO_SANDBOX_CODE=<tu-código>` (lo ves en *Messaging → Try it out → Send a WhatsApp message*).
Cada usuario debe mandar `join <tu-código>` al **+1 415 523 8886** desde su WhatsApp antes de pedir el código.
Para WhatsApp sin sandbox hay que dar de alta un número con Meta (tarda días).

### Mensajes de error que puede ver el usuario

`services/mensajes.js` traduce los errores de Twilio a mensajes claros, por ejemplo:
- **21608**: "Este número no está verificado en la cuenta de prueba…" → verifica el número (paso 2).
- **21408**: "La cuenta no tiene permiso para enviar SMS a México" → activa Geo permissions (paso 3).
- **20003**: credenciales incorrectas → revisa `TWILIO_ACCOUNT_SID` y `TWILIO_AUTH_TOKEN`.

---

## 10. Correr el proyecto en tu computadora

**Requisitos:** Node.js 20 o más nuevo, XAMPP (MariaDB) encendido.

```bash
# 1. Base de datos: abre XAMPP y enciende "MySQL"

# 2. Backend
cd cafeteria-backend
npm install          # solo la primera vez
npm run dev          # se reinicia solo al guardar cambios → http://localhost:4000

# 3. Frontend (en otra terminal)
cd cafeteria-itlc
npm install          # solo la primera vez
npm run dev          # → http://localhost:5173
```

El frontend sabe a qué backend conectarse por `VITE_API_URL` en `cafeteria-itlc/.env.local`.
Para usar tu backend local:
```
VITE_API_URL=http://localhost:4000/api
```

---

## 11. Subir el proyecto a E-nova

### 1) Base de datos (phpMyAdmin de E-nova)
1. **Haz un respaldo**: selecciona la base → *Exportar* → *Continuar*. Guarda el archivo.
2. Pestaña **SQL** → pega y ejecuta, en este orden:
   - `db/migraciones/002_roles_cocina_cajero.sql`
   - `db/semillas/usuarios_prueba.sql` (opcional)
   - `db/semillas/productos_prueba.sql` (opcional)
3. Crea el usuario propio de la base (sección 7).

### 2) Backend
1. Sube la carpeta `cafeteria-backend` **sin** `node_modules` (por Git o el Administrador de archivos).
2. En el panel: *Setup Node.js App* (o equivalente) → archivo de inicio `src/index.js`, versión de Node 20+.
3. Configura las variables de entorno (las mismas de `.env.example`) con los valores del servidor.
   Pon `NODE_ENV=production`.
4. Ejecuta `npm install` y reinicia la app.

### 3) Frontend
```bash
cd cafeteria-itlc
npm run build        # genera la carpeta dist/
```
Sube **el contenido de `dist/`** a la carpeta pública del dominio. `.env.production` ya apunta a `/api`
(el backend en el mismo dominio).

### 4) Comprueba
- `https://cafeteria-2.com/api/` responde `API Cafetería ITLC funcionando ✅`.
- Entra con cada usuario de prueba y revisa que cada uno llegue a su pantalla.
- Haz un pedido como cliente → aparece en cocina → márcalo listo → cóbralo y entrégalo en caja.

---

## 12. Pruebas

```bash
cd cafeteria-backend
npm test
```
Prueban, sin base de datos: la validación de pedidos (cantidades, productos repetidos), el folio,
las reglas de teléfono y contraseña, y **qué cambios de estado puede hacer cada rol**.

**Modo demo** (para presentaciones sin internet): en el frontend, `VITE_DEMO=true` hace que, si el backend no
responde, la app use datos locales falsos. **Nunca** lo actives en producción. Nota: el modo demo cubre las pantallas
del cliente y del administrador; las de cocina y caja necesitan el backend real.

---

## 13. Problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| El backend dice `Access denied for user` | `DB_USER`/`DB_PASSWORD` del `.env` no coinciden | Revisa el `.env` (sección 7) |
| Crear un pedido da "Error al crear pedido" | Falta ejecutar la migración 002 (columna `nota`) | Ejecuta `002_roles_cocina_cajero.sql` |
| Cocina o caja: "Sin conexión con el servidor" | El backend está apagado o `VITE_API_URL` apunta mal | Enciende el backend / revisa la URL |
| "No tienes permiso para esta acción" | El usuario tiene otro rol, o le cambiaron el rol y no ha vuelto a entrar | Cierra sesión y vuelve a entrar |
| "Tu sesión expiró" | El token dura 8 horas | Inicia sesión de nuevo |
| No llega el SMS | Número no verificado (Trial) o México sin Geo permission | Sección 9, pasos 2 y 3 |
| No suena el aviso en cocina | El navegador bloquea el sonido hasta que se toca la página | Toca **"Activar sonido"** |
| No puedo eliminar un usuario | Tiene pedidos (se perdería el historial) | Desactívalo en su lugar |
