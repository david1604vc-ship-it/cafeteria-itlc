# 🎓 Guion: cómo mostrarle las consultas al maestro de Base de Datos

Cafetería 2 ITLC · 28 de octubre de 2026

---

## 🎯 El maestro quiere ver (según su rúbrica 3+1)

1. **Despliegue de la BD en el servidor remoto** → mostrar que `cafeteri_cafeteria` vive en el servidor y listar sus tablas.
2. **Usuarios, roles y privilegios** → mostrar `cafereri_api` con permisos limitados + roles admin/cliente + contraseñas hasheadas.
3. **Características de la BD** → InnoDB, utf8mb4, integridad referencial y transacciones ACID, ¿cuánto ocupa?
4. **Conectividad y comprobación de permisos** → las consultas reales del login, del panel admin, y el bloqueo a clientes.

Tienes **todas esas consultas listas y comentadas** en [CONSULTAS-BD.sql](CONSULTAS-BD.sql): solo abre el archivo, copia y pega cada bloque en phpMyAdmin → pestaña **SQL**.

---

## 🚪 Cómo entrar a phpMyAdmin (Opción deseada: cPanel)

Ruta normal cuando el dominio funciona:
**cPanel de E-nova → Bases de datos MySQL / phpMyAdmin → elegir `cafeteri_cafeteria`**

⚠️ **Si `cafeteria-2.com` sigue suspendido** (por la verificación del email), prueba en este orden:

1. **La URL directa de cPanel** que vienen en el correo de bienvenida de E-nova (algo como `https://servidorXX.e-nova.host/cpanel` o `https://cpanelXX.e-nova.host`). Busca un correo de E-nova que diga "Welcome / Accesos al hosting".
2. **Por IP del servidor:** `https://189.199.226.10/cpanel` (cPanel acepta HTTPS por IP con advertencia de seguridad; avanza igual). Del mismo modo phpMyAdmin puede estar en `https://189.199.226.10/phpMyAdmin`.
3. **Escríbele a soporte (ya les mandaste el correo):** pídeles 3 cosas: *URL alternativa de cPanel, confirmar que el hosting sigue activo, y si ya validaste el email del dominio.*

## 🆘 Plan B (si el servidor sigue caído al momento de la demo)

1. **Cuenta honesta:** "El despliegue real está hecho en producción; el dominio está en reactivación por verificación del registrante mientras se resuelve con el proveedor." Muestra **evidencia**: el correo de E-nova del dump importado, capturas de phpMyAdmin cuando funcionó, y el archivo **CONSULTAS-BD.sql** con las consultas exactas que la app ejecuta.
2. **Ejecuta las consultas EN VIVO en tu laptop con un MariaDB local** (XAMPP incluye MariaDB):
   - Instala/abre XAMPP → arranca MySQL/MariaDB → entra a `http://localhost/phpmyadmin`
   - Crea la BD `cafeteri_cafeteria` con las 9 tablas (tu dump `.sql` del respaldo — búscalo en tus descargas/correo; si no lo tienes, el maestro ve la misma estructura en `SHOW CREATE TABLE` dentro de CONSULTAS-BD.sql)
   - Corre los bloques de CONSULTAS-BD.sql igual que en phpMyAdmin — **la explicación y el flujo son idénticos**; solo cambia que corre localmente.

---

## 🗣️ La demo en 6 pasos (de 5 minutos)

| Paso | Qué dices | Qué ejecutas (de CONSULTAS-BD.sql) |
|---|---|---|
| 1 | "La BD desplegada en el servidor E-nova es MariaDB 10.6.24, DB `cafeteri_cafeteria`, 9 tablas" | `SHOW TABLES` + `SELECT @@version` |
| 2 | "Tabla roles separa admin de cliente" | `SELECT * FROM roles` |
| 3 | "Contraseñas hasheadas bcrypt — nunca texto plano" | LEFT(contrasena,29) = `$2b$...` (empieza con `$2b$`) |
| 4 | "El motor es InnoDB, todo transaccional" | SELECT de information_schema (engine=InnoDB) |
| 5 | "Si inserto un detalle de producto inexistente, InnoDB lo RECHAZA: eso es integridad referencial" | INSERT con producto 999999 → verás el ERROR 1452 |
| 6 | "Y si creo un pedido,pedido+detalle se guardan JUNTOS o NADA (ACID) — la misma consulta que ejecuta la API en el pago" | START TRANSACTION + 2 INSERT + COMMIT |

Bonus si pregunta por **permisos**: "Los ejecutó el usuario `cafeteri_api`, que por GRANT solo tiene derecho sobre `cafeteri_cafeteria` — ni siquiera ve otras BD del servidor."

---

## ❓ Preguntas probables del maestro y tu respuesta

| Pregunta | Respuesta |
|---|---|
| ¿Cómo se conecta la app a la BD? | "Node.js con el driver `mysql2` — compatible con MariaDB — leyendo credenciales de un `.env` del servidor: host `localhost`, usuario `cafeteri_api`, su DB. Nunca desde el navegador directo." |
| ¿Y si un cliente abre la consola del navegador, inyecta SQL? | "Todas las consultas van por **prepared statements** (parametrizadas), no se concatena la entrada del usuario. Además el backend valida tipos." |
| ¿Cómo garantizan que no se pierda un pedido a la mitad? | "La API hace `BEGIN … COMMIT` de pedidos+detalle: guarda el registro y el detalle en una sola transacción ACID de InnoDB." |
| ¿Por qué los pedidos guardan precio_unitario en el detalle? | "Es un snapshot del precio al momento de compra: aunque el producto cambie de precio después, el historial queda exacto." |
| ¿Respaldos? | "Export `.sql` desde phpMyAdmin; es lo mismo que importamos al servidor cuando lo desplegamos." |
| ¿Índices? | "InnoDB crea índice en cada llave primaria y en las foráneas automaticamente; las consultas del panel son JOIN con filtros simples." |

---

## ✅ Checklist antes de pasar al frente

- [ ] Abre **CONSULTAS-BD.sql** en otra pestaña del editor (o en pantalla) para copiar con calma.
- [ ] Ten cPanel/phpMyAdmin **ya loggeado** en pestaña aparte.
- [ ] Contexto: cuando estés en phpMyAdmin, primero **selecciona** la BD `cafeteri_cafeteria` en el panel izquierdo — si no, las consultas salen sin datos.
- [ ] Ten un usuario de prueba listo con teléfono y contraseña reales (para mostrar el login).
- [ ] Recién permite usar phpMyAdmin si te lo pide el maestro; di claramente qué consulta copias y pegarás, si te escribe mal una cita del corriente.
