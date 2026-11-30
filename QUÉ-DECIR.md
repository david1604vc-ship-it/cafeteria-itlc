# 🎤 Guion de presentación — Seguimiento 2 (28-oct-2026)

Cafetería 2 ITLC · Duración sugerida: **12–15 minutos + demo en vivo**

> Regla de oro: cada diapositiva de la presentación lleva el número que el profesor/asesor va a marcar en el formato del 2° seguimiento ("Presentó Sí/No"). Ve página por página y menciona los datos.

---

## PORTADA
- Preséntate y menciona el nombre del proyecto: **Cafetería 2 ITLC**.
- Arranca con la buena noticia: **"La aplicación ya está en producción, en línea con dominio propio"**.

## AGENDA
- Recorre rápido los 11 entregables que veremos, agrupados en 3 materias. **No profundices aquí**, la agenda es solo el mapa para el auditorio.

## ESTADO DEL PROYECTO
Di esto tal cual (o en tus palabras):
> "El sistema ya corre en un servidor de verdad: dominio **cafeteria-2.com** con HTTPS. Backend en **Node.js 22 + Express**, frontend en **React + Vite**, y la base de datos **MariaDB 10.6** con **9 tablas y 39 productos** de catálogo en producción."

---

# 🟠 1 · PROGRAMACIÓN WEB

## Rúbrica 1 — Interfaz y navegación integrada
- **Qué decir:** "Es una SPA, todo ocurre dentro de una sola app sin recargas. Con React Router navegamos: login → menú → carrito → pago → ticket → panel admin."
- **Frase ancla:** *"El usuario llena el carrito de productos en la pantalla del menú y, al pasar al formulario de pago, el carrito sigue ahí."*
- **Criterio de la rúbrica (30 %):** menciona también que **incorporamos las correcciones de la primera revisión** (ajustes de diseño y consistencia señalados por el comité).
- **Si piden más:** el material complementario **PARTE-TÉCNICA.pptx** tiene el diseño de pantallas avanzadas y del panel del administrador.

## Rúbrica 2 — Funcionalidades principales y manejo de datos
- **Qué decir:** enumera las funciones: **login con teléfono + JWT**, **catálogo de 39 productos**, **carrito con nota y folio de pedido**, **historial de pedidos**, **panel de administración con estadísticas**, **recuperación por WhatsApp con Twilio**.
- **Sobre el manejo de datos:** "Validamos en el *frontend* antes de enviar (no se puede enviar un formulario vacío o con letras en el teléfono) y validamos también en el servidor por si alguien usa la consola del navegador. La BD respalda con llaves foráneas que no se generen registros huérfanos."
- **Criterio de la rúbrica (40 %):** "Se permiten datos de prueba — y los datos que metamos HOY en la demo **se guardan y se recuperan correctamente**: el pedido que hagamos en vivo aparece en el historial del cliente y en el panel del administrador."

## Rúbrica 3 — Pruebas y demostración de avance
- **Antes de la demo, muestra el estado:**
> "Ya probamos el flujo completo de principio a fin (login → pedido → pago → ticket) con usuarios reales, y con ambos roles (cliente y administrador). Hoy lo van a ver en vivo, en el ambiente de producción."
- **Criterio de la rúbrica (30 %):** "También incluimos **validación de campos** y **manejo de errores básicos** (contraseña incorrecta, campos vacíos), y **explicamos el código** (React / Express / SQL) y los **pendientes para la entrega final**."
- Haz la **DEMO EN VIVO** del sistema en línea (ver sección de demo al final).

---

# 🟢 2 · CULTURA EMPRESARIAL

## Rúbrica 1 — Mercado potencial
- **Cliente objetivo:** comunidad del ITLC (alumnos, docentes y administrativos), **1,000–2,000 personas**.
- **Demanda estimada:** ~**15 pedidos por minuto** en el recreo.
- **Ventana de oportunidad:** el hábito de consumo YA existe; el proyecto lo digitaliza y agiliza, no lo crea de cero.

## Rúbrica 2 — Competidores directos
- **La lámina ya trae la tabla. Explica 2 diferencias fuertes: 1) la fila del comedor tradicional pierde 10–15 min en el recreo, 2) las apps de delivery cobran 25–30 % de comisión y no cubren bien la cafetería del ITLC.**
- **Tu diferencia:** *0 % de comisión, pedido anticipado, folio + ticket, datos para el concesionario.*

## Rúbrica 3 — Soluciones alternativas o sustitutas
- **Recorre la tabla (fila, WhatsApp/por llamada, delivery, control manual)** y cierra así:
> "Todos los sustitutos fallan en algo: velocidad, frescura, costo o en el registro de la orden. El proyecto cubre el hueco sin sustituir la operación tradicional del negocio."

## Rúbrica 4 — Propuesta de valor y viabilidad comercial
- **Modelo de costo:** "*se sustenta en infraestructura planificada de E-nova (**$1,199.99 MXN/año**), no por pedido ni por transacción.*"
- **Viabilidad:** "Con un costo fijo anual, el número de pedidos necesarios para cubrir el hosting es **muy bajo**; después de eso las ventas del concesionario crecen sin costo tecnológico adicional."
- ¡Con esto queda claro que es un sistema rentable!

## Rúbrica 5 — Propiedad intelectual e identidad comercial
- **Lo duro:** *"El código es del equipo; la marca del negocio es del concesionario/dueño de la cafetería; el dominio y el hosting están contratados a nombre del proyecto."*
- Si preguntan por licencia: hoy está el proyecto como trabajo académico, la alternativa es licenciar después (**MIT** o licencia comercial).

---

# 🔵 3 · ADMINISTRACIÓN DE BASE DE DATOS

## Rúbrica 1 — Despliegue de la BD en el servidor remoto
- Motor: **MariaDB 10.6.24** en el servidor E-nova Linux (e-Pro).
- La migración de la base se hizo **exportando/importando un dump `.sql`**: primero se respaldó todo, luego se restauró en el servidor remoto.
- Pasos reales de despliegue: crear BD `cafeteri_cafeteria` en cPanel → crear usuario → importar dump `.sql` con phpMyAdmin → la API conecta con credenciales en `.env`.
- **Punto clave:** acceso SOLO desde **localhost** del servidor (nunca expuesto a internet).

## Rúbrica 2 — Usuarios, roles y privilegios
- **Frase clave para abrir (es la nota del maestro, literal):** *"Cada rol se asigna según la función que va a desempeñar el usuario"* — y la lámina trae la tabla de los 4:
  - **root** → todos los privilegios sobre todas las bases (solo para el administrador del servidor; la app **NUNCA** lo usa).
  - **Administrador de la BD del proyecto** → todos los privilegios, pero SOLO sobre `cafeteri_cafeteria` (mantenimiento, respaldos, phpMyAdmin).
  - **`cafeteri_api` (cuenta técnica / programador)** → privilegios limitados a los datos de las tablas existentes (SELECT, INSERT, UPDATE, DELETE). Es la cuenta con la que el backend se conecta.
  - **Consultor** → solo lectura (GRANT SELECT), para analistas; en CONSULTAS-BD.sql hay una demo completa para crearlo en vivo y mostrar que NO puede insertar.
- **En la APP:** tabla de `roles` en la BD; **el login genera un JWT** que lleva el rol; el backend valida con middleware entre cliente/admin cada ruta crítica.
- **Frase ancla:** *"Un usuario rol cliente no puede ejecutar ninguna consulta para procesar pagos ni ver estadísticas."*

## Rúbrica 3 — Características de la BD
- **InnoDB:** transacciones **ACID** (el pedido y su detalle se comprometen juntos) y llaves foráneas (integridad).
- **utf8mb4:** soporta acentos, ñ y emojis.
- **Índices** en llaves para rendimiento del panel del administrador.
- **El volumen es pequeño** hoy, y la BD cabe **holgadamente** en el disco de 250 GB durante años.

## Rúbrica 3.5 — Conectividad y comprobación de permisos
- **Abre con la aclaración que da el maestro en su nota:** *"Cada cliente de la app NO se conecta directo a MySQL con sus propias credenciales: el servidor de la app usa UNA SOLA CUENTA TÉCNICA (`cafeteri_api`) con privilegios limitados, y los permisos de cada cliente se gestionan dentro de la aplicación (roles + JWT)."*
- La API usa **driver mysql2** (compatible con MariaDB) vía credenciales en `.env`.
- **Comprobación con dos perfiles** (exactamente lo que pide la rúbrica: "pruebas con diferentes cuentas o perfiles"): con la cuenta **cliente** la ruta de admin da rechazo y NO se ejecuta ninguna consulta; con la cuenta **admin** el JOIN de estadísticas SÍ se ejecuta.
- **Puento final:** "y así como lo contamos es como lo van a ver en vivo en la siguiente diapositiva".

---

# 🎬 DEMO EN VIVO (URL)

Tener abierta de antemano:
- Pestaña 1 → **cafeteria-2.com** (app del cliente)
- Pestaña 2 → ya autenticado en el **Panel del Administrador**

**Guión de la demo (orden):**
1. Entrar a la URL y mostrar la portada (HTTPS + dominio real).
2. Login con usuario de prueba.
3. Mostrar el catálogo, hacer un pedido hasta pagar y ver el **ticket**.
4. Cambiar a la pestaña del **Panel del Administrador** y recargar; **el pedido recién hecho se ve reflejado en las estadísticas y en el listado** (esto comprueba BD-conectividad-permisos a la vez).
5. Si piden evidencia de BD, abrir cPanel → phpMyAdmin y mostrar la tabla `pedidos`/`detalle_pedido` con el folio recién creado.

---

# ⚠️ PUNTOS CRÍTICOS (posibles preguntas y respuesta rápida)

| Lo que te van a preguntar | Respuesta rápida |
|---|---|
| ¿Por qué no MySQL y sí MariaDB? | "MariaDB es 100 % compatible con MySQL y viene incluida en el hosting, sin costo extra." |
| ¿Cada cliente se conecta directo a la BD? | "No — esa es justamente la arquitectura correcta: una sola cuenta técnica `cafeteri_api` en el servidor, y los permisos de cada cliente se gestionan en la app con roles + JWT." |
| ¿Qué roles de BD definieron? | "Los 4: root (solo servidor), administrador de la BD del proyecto, cuenta técnica programador `cafeteri_api` y consultor de solo lectura. Cada uno con privilegios según su función." |
| ¿Cómo comprueban los permisos? | "Con 2 cuentas: la de cliente recibe rechazo en rutas de admin (ni siquiera se ejecuta consulta) y la de admin ejecuta los JOIN de estadísticas. En la demo se ve en vivo." |
| ¿Contrataron otro servidor o es único? | "Un solo servidor compartido (E-nova e-Pro) que alberga las 3 capas: frontend, API y BD. Hay plan de escalamiento en 3 fases si crece el uso." |
| ¿Cuánto cuesta el proyecto? | "El hosting es $1,199.99 MXN/año. Los usuarios (1,000–2,000) son la comunidad del ITLC." |
| ¿Cada quién ve sus datos? | "Sólo el dueño de cada pedido ve su historial; los roles de BD (admin/cliente) están en la tabla `roles` y el JWT lleva el rol del usuario." |
| ¿Y si el servidor se cae? | "El plan de escalamiento ya contempla pasar a un VPS conservando la misma estructura de perfil (fase 3). La migración ya se ensayó en este proyecto." |
