# 📄 Documentación de Infraestructura — Cafetería 2 ITLC

**Proyecto:** Cafetería 2 ITLC (aplicación web de cafetería escolar)
**Dominio en producción:** https://cafeteria-2.com
**Proveedor:** E-nova (hosting compartido Linux, plan **e-Pro**, contrato anual — $1,199.99 MXN/año)

---

## 📊 Tabla resumen

| # | Pregunta | Respuesta corta |
|---|----------|-----------------|
| 1 | ¿Qué tipo de servidor se va a contratar? | Servidor compartido Linux con cPanel, LiteSpeed y soporte Node.js (plan e-Pro de E-nova, anual) |
| 2 | ¿Cuántos núcleos, cuántas transacciones? | CPU compartida (ráfagas ~2 vCPU), 2 GB RAM, 70 procesos concurrentes; ~500–750 consultas/min en hora pico |
| 3 | ¿Características de la base de datos? | MariaDB 10.6 relacional, motor InnoDB (ACID), utf8mb4, 9 tablas, acceso solo local |
| 4 | ¿Cuántos servidores? | 1 servidor con las 3 capas (frontend, API, BD) |
| 5 | ¿Escalamiento? | Vertical: subir plan (RAM/CPU/ancho de banda/almacenamiento) o migrar a VPS en un año si crece |
| 6 | ¿Qué base de datos se utilizará? | MariaDB 10.6 (100% compatible con MySQL) |
| 7 | ¿Justificación de esa BD? | El modelo de datos es relacional, es transaccional (ACID), viene incluida sin costo extra y requiere cero cambios de código |
| 8 | ¿Necesidades del proyecto? | Catálogo, pedidos en línea, login con JWT, panel admin, HTTPS, dominio propio y BD transaccional |
| 9 | ¿Dónde se instala la BD? | En el mismo servidor (localhost), BD `cafeteri_cafeteria`, administrada con phpMyAdmin |
| 10 | ¿Cantidad de datos a guardar? | Inicial ~12 KB (dump); proyección ~25–35 MB/año |
| 11 | ¿Cuánto va a crecer la BD? | Crecimiento lento y lineal: <200 MB en 5 años (menos del 0.1% del disco de 250 GB) |
| 12 | ¿Si hay muchas transacciones va a subir? | Sí: plan de 3 fases — upgrade de plan → VPS dedicado → separar BD |

---

## 1. ¿Qué tipo de servidor se va a contratar?

Se contrató un **servidor compartido (hosting web administrado) con sistema operativo Linux**, plan **E-nova Linux e-Pro** pagado anualmente ($1,199.99 MXN/año).

Características del servidor contratado:

- **Panel de control:** cPanel
- **Servidor web:** LiteSpeed (alto rendimiento, reemplazo de Apache)
- **Soporte de aplicaciones Node.js** mediante Passenger (Application Manager de cPanel)
- **Base de datos incluida:** MariaDB 10.6 con phpMyAdmin
- **Almacenamiento:** 250 GB
- **Memoria RAM:** 2 GB
- **Procesos simultáneos:** hasta 70 (entry processes)
- **Dominios:** hasta 30 (se usa 1: `cafeteria-2.com`, incluido gratis el primer año)
- **Certificado SSL:** Let's Encrypt (AutoSSL), con redirección forzada de HTTP → HTTPS

> Se eligió hosting compartido en lugar de un servidor dedicado o VPS porque el proyecto es de una sola cafetería escolar: el tráfico es bajo y moderado, y el costo anual es mínimo comparado con un servidor dedicado.

## 2. ¿Cuántos núcleos y cuántas transacciones?

**Núcleos:** en hosting compartido la CPU no se contrata por núcleos fijos, sino que se comparte del servidor físico con límites de consumo: el plan permite el equivalente a **~2 vCPU en ráfagas**, **2 GB de RAM dedicada** y **70 procesos concurrentes** (peticiones simultáneas al servidor).

**Transacciones (estimación del proyecto):**

- Comunidad escolar estimada: **1,000 – 2,000 usuarios** (alumnos y personal).
- Hora pico (recreo): ~**15 pedidos por minuto**; cada pedido genera **5–10 consultas** a la base de datos (login, leer menú, insertar pedido, insertar detalle, actualizar estado).
- **Carga pico estimada: ~500–750 consultas/min (≈ 12 por segundo)**, más la navegación web normal (miles de peticiones HTTP/minuto que LiteSpeed absorbe sin problema).
- MariaDB con motor InnoDB maneja cientos de consultas simples por segundo en este hardware, por lo que **la capacidad contratada cubre el pico con holgura**.

## 3. ¿Qué características va a tener la base de datos?

| Característica | Valor |
|---|---|
| Motor / SGBD | **MariaDB 10.6** (relacional, SQL) |
| Motor de almacenamiento | **InnoDB** → transacciones ACID, llaves foráneas, integridad referencial |
| Juego de caracteres | **utf8mb4** (acentos, ñ y emojis) |
| Tablas | **9 tablas relacionales** |
| Acceso | Solo desde el propio servidor (**localhost**), no expuesta a internet |
| Administración | phpMyAdmin desde cPanel + respaldos en formato `.sql` |

**Tablas de la base de datos** (`cafeteri_cafeteria`):

1. `roles` — roles del sistema (admin, cliente)
2. `usuarios` — clientes y administradores (login por teléfono + contraseña con hash)
3. `recuperacion_contrasena` — tokens de recuperación (por WhatsApp)
4. `categorias` — categorías del menú
5. `productos` — catálogo (39 productos, con categoría y subcategoría, precio)
6. `promociones` — descuentos y ofertas vigentes
7. `pedidos` — encabezado del pedido (folio, usuario, fecha, estado, nota)
8. `pedido_detalle` — renglones del pedido (producto, cantidad, precio unitario)
9. `pagos` — registro de pagos

Las relaciones (`usuarios → pedidos → pedido_detalle → productos`) se protegen con **llaves foráneas** de InnoDB: no puede existir un detalle de pedido de un producto inexistente, y un pedido y sus renglones se guardan de forma **atómica** (o todo o nada).

## 4. ¿Cuántos servidores?

**Un (1) solo servidor**, que aloja las tres capas de la aplicación:

| Capa | Tecnología | Dónde vive |
|---|---|---|
| Frontend (SPA React) | Archivos estáticos | Servidos por LiteSpeed en `public_html` |
| Backend (API REST) | Node.js 22 + Express | Passenger bajo la ruta `/api` |
| Base de datos | MariaDB 10.6 | Servicio local en el mismo servidor |

Aunque físicamente es un servidor, la arquitectura es de **3 capas separadas lógicamente**: el frontend no toca la base de datos directamente, solo habla con la API, y la API es la única que consulta la BD por `localhost`. Esto permite que en el futuro cada capa se pueda mover a su propio servidor sin reescribir la aplicación.

*Ventaja de la BD local:* la comunicación API↔BD viaja internamente (latencia casi nula) y la base de datos queda **aislada de internet** (solo la API la alcanza).

## 5. Estrategia de escalamiento (vertical)

Se aplicará **escalamiento vertical**: aumentar los recursos del mismo servidor en lugar de repartir la carga entre varios.

- **Ancho de banda y almacenamiento:** el plan permite subir de paquete en E-nova (más almacenamiento, más ancho de banda, más RAM/CPU) **sin migrar nada**: el sitio, la API y la BD no se mueven.
- **Horizonte de 1 año:** si el consumo se acerca a los límites del compartido (70 procesos / CPU), se migrará a un **servidor virtual dedicado (VPS)** con más recursos, conservando la misma pila (Linux + LiteSpeed + Node.js + MariaDB). La migración ya está probada: se hizo de Aiven/Render a E-nova exportando e importando un dump SQL.

Esto es escalabilidad vertical: **misma máquina (o misma ubicación), más recursos**, que es la estrategia adecuada cuando el crecimiento esperado es moderado y progresivo, como en este proyecto.

## 6. ¿Qué base de datos se va a utilizar?

**MariaDB 10.6** — sistema gestor de base de datos relacional (SQL), derivado de MySQL, incluido en el servidor de hosting.

## 7. Justificación de la base de datos elegida

1. **El modelo de datos es relacional por naturaleza:** usuarios con roles, productos con categorías, pedidos con detalles ligados a productos. Ese esquema de entidades y relaciones es exactamente para lo que fue diseñada una BD SQL.
2. **Integridad y transacciones (ACID con InnoDB):** al crear un pedido, el encabezado y sus renglones se guardan juntos o no se guardan; las llaves foráneas impiden datos huérfanos (un pedido sin usuario, un detalle sin producto).
3. **Costo cero y ya incluida:** viene con el hosting; no hay que contratar un servicio administrado aparte (como MongoDB Atlas o una BD gestionada), que sería más caro para una cafetería escolar.
4. **Compatibilidad 100% con MySQL:** el backend (Node.js + Express) usa el driver estándar `mysql2`, el mismo código funciona sin cambios; cualquier herramienta o tutorial de MySQL aplica igual.
5. **Madurez y herramientas:** MariaDB es un proyecto open source consolidado, con phpMyAdmin para administrar, respaldos en SQL de un clic y enorme comunidad de soporte.
6. **Rendimiento suficiente:** para el volumen esperado (miles de pedidos al día como máximo) sobra capacidad; las consultas son simples e indexadas.

## 8. ¿Cuáles son las necesidades del proyecto?

**Necesidades funcionales** (lo que la app hace):

- Catálogo en línea del menú (39 productos) con categorías, subcategorías y promociones
- Registro e inicio de sesión por número de teléfono con contraseña cifrada (JWT)
- Realización de pedidos en línea con folio y nota personalizada
- Historial de pedidos del cliente y panel de administración con dashboard y estadísticas
- Recuperación de contraseña vía WhatsApp (Twilio)
- Acceso seguro con HTTPS y dominio propio

**Necesidades técnicas** (lo que la infraestructura debe dar):

| Necesidad | Cómo se cubre |
|---|---|
| Ejecutar API en Node.js | Passenger (Application Manager de cPanel) |
| Base de datos relacional transaccional | MariaDB 10.6 incluida |
| Servir frontend SPA React | LiteSpeed + reglas de reescritura (.htaccess) |
| Tráfico cifrado | SSL Let's Encrypt + redirección 301 a HTTPS |
| Disponibilidad 24/7 | Servidor de hosting administrado (uptime del proveedor) |
| Respaldo de información | Respaldos `.sql` exportables desde phpMyAdmin |

## 9. ¿Dónde se va a instalar la base de datos?

En el **mismo servidor de hosting que la aplicación** (E-nova, `cafeteria-2.com` / `189.199.226.10`), como servicio **MariaDB local**:

- La BD solo acepta conexiones desde `localhost` — no está expuesta a internet.
- La API (Node.js) es el único componente que se conecta, con un usuario dedicado (`cafeteri_api`) con permisos únicamente sobre su base de datos.
- Nombre de la base de datos: `cafeteri_cafeteria`.
- Administración y respaldos: **phpMyAdmin** dentro de cPanel.

Si en el futuro el crecimiento lo exige (fase 3 del escalamiento), la BD puede mudarse a un servidor dedicado para bases de datos sin cambiar el código: solo se actualiza la variable `DB_HOST` de la API.

## 10. ¿Cantidad de datos que se van a guardar?

- **Estado inicial (hoy):** dump SQL de ~**12 KB** — 9 tablas vacías de pedidos + 39 productos + usuarios de prueba.
- **Por pedido:** ~1.5–2 KB (renglón de pedido + 1 a 5 detalles).
- **Proyección anual:** ~1,000–2,000 pedidos/año + ~500 usuarios nuevos/año ≈ **25–35 MB por año**.
- **Multimedia:** las fotos de productos (si se suben al servidor) pesan ~50–100 KB c/u; el catálogo completo ≈ 4 MB.

Con **250 GB de almacenamiento** contratados, los datos de la aplicación ocupan hoy **menos del 0.01%** del espacio disponible.

## 11. ¿Cuánto va a crecer la base de datos?

El crecimiento es **lento, lineal y predecible**, proporcional al número de pedidos:

| Escenario | Pedidos/año | Crecimiento de BD/año |
|---|---|---|
| Conservador | 2,000 | ~5 MB |
| Esperado | 5,000 | ~10 MB |
| Alto (muy exitoso) | 20,000 | ~40 MB |

**En 5 años, incluso en el escenario alto, la BD no pasará de ~200 MB** — menos del 0.1% del disco de 250 GB. Los únicos elementos que podrían crecer más rápido son las fotos de productos y los registros/logs, que se controlan con rotación y limpieza periódica. **Conclusión: el almacenamiento no será un problema de capacidad en años, y el disco contratado da margen sobrado.**

## 12. Si hay muchas transacciones, ¿va a subir (escalar)? — Plan de escalamiento

Sí. El plan de reacción al crecimiento de transacciones es **escalamiento vertical por fases**:

**Fase 1 — Hoy (hosting compartido e-Pro):** cubre cómodamente el pico estimado (~750 consultas/min, 70 procesos concurrentes). El frontend estático se sirve cachéado por LiteSpeed, descargando al backend.

**Fase 2 — Upgrade de plan (sin migrar):** si el consumo se acerca a los límites, se sube de paquete en E-nova: más CPU, más RAM, más ancho de banda y más almacenamiento. No se cambia nada de código ni se mueven archivos.

**Fase 3 — VPS dedicado (~1 año, si el crecimiento lo justifica):** migrar a un servidor virtual con 2–4 núcleos y 4–8 GB de RAM con la misma pila. La ruta de migración ya está probada en este proyecto (dump de BD + código + variables de entorno). Si aun así el tráfico siguiera creciendo, el paso final sería separar la base de datos a su propio servidor.

**Optimizaciones ya implementadas para estirar la capacidad actual:**

- Índices en llaves primarias y foráneas (consultas rápidas sin escalar)
- Caché de archivos estáticos en LiteSpeed (el menú y la app se sirven rápido sin tocar Node)
- Rate limiting en la API (evita que un cliente sature el servidor)
- Conexión a la BD por `localhost` (sin latencia de red)

---

## Anexo — Datos técnicos reales del entorno de producción

| Elemento | Valor |
|---|---|
| Servidor | E-nova Linux e-Pro (compartido, anual) |
| IP del servidor | 189.199.226.10 |
| Servidor web | LiteSpeed + cPanel |
| Runtime backend | Node.js 22 (Passenger), app en `/api` |
| Frontend | React + Vite (SPA, archivos estáticos) |
| Base de datos | MariaDB 10.6.24, BD `cafeteri_cafeteria` |
| Tablas / productos | 9 tablas / 39 productos |
| SSL | Let's Encrypt (AutoSSL) + redirect 301 a HTTPS |
| Fecha de puesta en producción | Septiembre 2026 |
