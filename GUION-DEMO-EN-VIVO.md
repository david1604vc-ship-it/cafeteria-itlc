# 🎬 GUION DE DEMO EN VIVO — https://cafeteria-2.com

**Duración:** 5–6 minutos · **Verificado hoy:** el sitio responde HTTP 200 y la API está en línea.

> Regla: mientras haces cada clic, DI lo que hace la app de fondo (qué consulta corre, qué tabla se toca).
> Eso es lo que conecta la demo con las rúbricas de Programación Web y BD.

---

## ✔ ANTES DE EMPEZAR (hazlo 10 minutos antes de tu turno)

| # | Preparación | Para qué |
|---|---|---|
| 1 | Pestaña 1: `https://cafeteria-2.com` cargada (portada visible) | Primera impresión: dominio propio + HTTPS |
| 2 | Pestaña 2: login ya escrito (número y contraseña guardados en el navegador) | Login rápido, sin teclear delante del comité |
| 3 | Pestaña 3: phpMyAdmin abierto en cPanel, BD `cafeteri_cafeteria` seleccionada | Evidencia de datos reales |
| 4 | Lápiz para anotar el **folio** del pedido cuando salga | Lo usarás en el paso 5 |
| 5 | Usuario de prueba listo + cuenta admin lista | Conoces ambas contraseñas de memoria |

**Prueba ensayada:** si ya hiciste el ensayo del folio `F-DEMO-001`, verifica con
`SELECT folio FROM pedidos;` que ya esté borrado.

---

## PASO 1 · La portada (30 seg) — despliegue en producción

En **Pestaña 1**, muestra la URL en la barra: **cafeteria-2.com con HTTPS** (candado de seguridad).

- **Dí:** *"El sistema está desplegado en un servidor remoto con dominio propio y certificado SSL de Let's Encrypt. Proveedor E-nova, plan Linux e-Pro."*
- **Rúbrica BD 1** cubierta ⭐

## PASO 2 · Login correcto (45 seg) — autenticación + JWT

En **Pestaña 2**, inicia sesión con usuario cliente (teléfono + contraseña).

- **Dí:** *"El frontend valida: número de teléfono y contraseña no vacíos. Se envía por HTTPS a la API; la API hace un SELECT contra la tabla `usuarios`, compara con hash bcrypt y —si es correcta— firma un token JWT que lleva el rol."*
- Si falla un intento a propósito (contraseña mal), úsalo: *"y aquí ven el manejo de errores de credenciales."*
- **Rúbrica PW 3 (validación de campos y errores básicos)** ⭐

## PASO 3 · Pedir: menú → carrito → nota → pago (1.5 min) — funcionalidades

1. Entra al **menú/catálogo**: *"39 productos con categorías y subcategorías, servidos desde la tabla `productos`."*
2. Agrega 2–3 productos al carrito: *"el carrito vive en un estado global (React Context), se conserva entre pantallas."*
3. Escribe una **NOTA** en el pedido: *"cada pedido permite nota personalizada."*
4. Confirma el **pago → ticket con FOLIO**.
5. 📝 **Anota el folio que salga en el ticket.**

- **Dí:** *"Al confirmar, la API hace INSERT a `pedidos` (encabezado) + INSERT a `pedido_detalle` (renglones) EN LA MISMA transacción. Con COMMIT: o todo queda, o nada queda."*
- **Rúbrica PW 2 (carrito, compra, total) + BD características (ACID)** ⭐

## PASO 4 · Ticket (30 seg) — folio y desglose

Muestra el ticket: folio único + nota + desglose.
- **Dí:** *"Este folio es único, generado por la BD. Con él se puede rastrear el pedido completo."*

## PASO 5 · En phpMyAdmin: PROBAR que se guardó (1 min) — el puente clave

En **Pestaña 3**, pega esto en el cuadro SQL (cambia el folio por el que anotaste) y clic **Continuar**:

```sql
SELECT pedidos.folio, usuarios.telefono, pedidos.estado, pedidos.nota
FROM pedidos
JOIN usuarios ON usuarios.id = pedidos.id_usuario
WHERE pedidos.folio = 'EL_FOLIO_QUE_ANOTASTE';
```

- Verás **tu pedido real** en la tabla, con nota y teléfono del usuario. ✅
- **Dí:** *"Ahí está el registro EXACTO que acabamos de crear en la demo, guardado en la BD del servidor remoto."*
- Si el maestro pide extra → muestra el ERROR 1452 y la transacción (Pasos 5–6 de `GUIA-FACIL-BD.pdf`).
- **Rúbrica BD 1 (datos reales) + PW 2 (los datos se guardan y se RECUPERAN)** ⭐⭐

## PASO 6 · Panel del administrador (1 min) — permisos + estadísticas

Abre el **panel del administrador** (pestaña nueva, cuenta admin).

- **Dí:** *"El panel carga estadísticas de ventas con consultas JOIN que la API ejecuta al servidor MariaDB con la cuenta técnica `cafeteri_api`."*
- Recarga la página: **las estadísticas reflejan el pedido que acabamos de hacer** (punto fuerte de la demo).
- Si antes de entrar con admin muestras el intento con el CLIENTE → te rechaza la ruta: *"un usuario rol cliente NO puede ejecutar esta consulta; el backend valida el rol del JWT antes de tocar la BD."*
- **Rúbrica BD 2 y 3.1 (roles + conectividad + comprobación con perfiles)** ⭐⭐⭐

---

## CIERRE (30 seg)

- *"Eso es la app completa: producción real con dominio propio, roles que se controlan con JWT y una base de datos transaccional en el servidor remoto."*
- Si el comité pide "explica el código": React Router y Context en `src/`, Express con rutas `/api`, consultas preparadas, bcrypt, transacciones… un minuto.
- Si piden pendientes: *"El plan de respaldo y escalamiento está documentado para la entrega final."*

---

## SI ALGO SE CAE EN VIVO (mientras expones)

- **El sitio no carga** → di la verdad: *"El despliegue es real y está en producción; el servidor está contestando lento en este momento."* Espera ~30 seg y refresca. Si no reacciona, pasa al siguiente ítem.
- **Plan B de consultas** → abre `panel-consultas-bd.html` en el navegador y muestra ahí las consultas con sus explicaciones; sigue igual el guion.
- **Si el folio no aparece en la BD** → no pelees con el maestro: revisa que hayas cambiado `'EL_FOLIO_QUE_ANOTASTE'` por el folio real, sin espacios.
- Léelo en voz alta con calma: cualquier fallo en vivo lo aprovechas como demo de errores: *"y aquí el sistema nos avisa del problema."*
