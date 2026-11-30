-- ============================================================
-- CONSULTAS PARA LA DEMOSTRACIÓN DE BD — Cafetería 2 ITLC
-- Pegar en: cPanel → phpMyAdmin → (seleccionar cafeteri_cafeteria) → pestaña SQL
-- Odenadas igual que las 3+1 rúbricas del maestro de Administración de BD.
-- ============================================================

-- ============================================================
-- RÚBRICA 1 · Despliegue en el servidor remoto
-- ============================================================

-- ¿Dónde y con qué versión está la BD en producción?
SELECT @@version AS version_mariadb, @@hostname AS servidor, @@version_compile_os AS sistema_operativo;

-- ¿Qué bases existen y qué tablas tiene la nuestra?
SHOW DATABASES;
USE cafeteri_cafeteria;
SHOW TABLES;

-- Estructura real de las 2 tablas clave del negocio (del dump importado):
SHOW CREATE TABLE usuarios;
SHOW CREATE TABLE pedidos;
SHOW CREATE TABLE pedido_detalle;

-- ============================================================
-- RÚBRICA 2 · Usuarios, roles y privilegios
-- ============================================================

-- ¿Qué usuario usa la API y qué privilegios tiene? (mínimo privilegio, sin root)
SHOW GRANTS FOR 'cafeteri_api'@'%';

-- ¿Qué cuentas existen en el motor y cuáles son del sistema de la cafetería?
SELECT User, Host FROM mysql.user WHERE User LIKE 'cafeteri%';

-- Roles de la APLICACIÓN (tabla roles: admin / cliente)
SELECT * FROM roles;
-- ¿Quién es admin y quién es cliente? (sin exponer contraseñas, que están hasheadas)
SELECT u.id, u.telefono, r.nombre AS rol
FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol
ORDER BY r.nombre, u.id
LIMIT 10;

-- Comprobar que las contraseñas NO están en texto plano: solo hash bcrypt
SELECT id, LEFT(contrasena, 29) AS hash_bcrypt, LENGTH(contrasena) AS longitud_hash
FROM usuarios
LIMIT 3;

-- DEMO EN VIVO (si el maestro pide “probar otro rol”): crear el CONSULTOR, que solo LEE
-- (máximo privilegio = SELECT; si intenta un INSERT le dará ERROR de permisos — eso
-- también es la comprobación de la rúbrica 3.1)
-- Descomenta estas líneas, cambia la contraseña y ejecuta:
-- CREATE USER IF NOT EXISTS 'cafeteri_consulta'@'localhost' IDENTIFIED BY 'DEMO-2026!';
-- GRANT SELECT ON cafeteri_cafeteria.* TO 'cafeteri_consulta'@'localhost';
-- SHOW GRANTS FOR 'cafeteri_consulta'@'localhost';
-- (prueba del límite desde esa cuenta, y verás que falla:)
-- INSERT INTO roles VALUES (3, 'no-deberia-poder');

-- ============================================================
-- RÚBRICA 3 · Características de la BD
-- ============================================================

-- Motor y colación de la BD (debe ser InnoDB + utf8mb4)
SELECT table_name, engine, table_collation
FROM information_schema.tables
WHERE table_schema = 'cafeteri_cafeteria';

-- ¿Cuánto ocupa la BD hoy? (respaldo a la tesis: pocos MB)
SELECT table_schema AS base_datos,
       ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS mb_totales
FROM information_schema.tables
WHERE table_schema = 'cafeteri_cafeteria'
GROUP BY table_schema;

-- Integridad referencial: ¿puedo insertar un pedido de un producto inexistente?
-- (El maestro verá el ERROR de llave foránea de InnoDB en vivo)
START TRANSACTION;
INSERT INTO pedido_detalle (id_pedido, id_producto, cantidad, precio_unitario)
VALUES (1, 999999, 1, 10.00);  -- producto 999999 NO existe
ROLLBACK;

-- Transacción ACID: un pedido y su detalle se guardan JUNTOS o NADA se guarda
START TRANSACTION;
INSERT INTO pedidos (id_usuario, folio, estado, nota)
VALUES (1, 'F-DEMO-001', 'pendiente', 'demo en clase');
SET @folio := LAST_INSERT_ID();
INSERT INTO pedido_detalle (id_pedido, id_producto, cantidad, precio_unitario)
VALUES (@folio, 1, 2, 45.00);
COMMIT;
-- (Si se hace COMMIT, ambos INSERT quedan; si se hace ROLLBACK en vez de COMMIT, NINGUNO queda — esa es la ACID demo)

-- ============================================================
-- RÚBRICA 3.1 · Conectividad de la aplicación y comprobación de permisos
-- ============================================================

-- La consulta que ejecuta el LOGIN de la app (SELECT + hash)
SELECT u.id, u.telefono, r.nombre AS rol, u.contrasena
FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol
WHERE u.telefono = '5500000000';
-- Regla en la app: bcrypt.compare(contrasena_ingresada, u.contrasena) → se genera el JWT

-- La consulta del PANEL DEL ADMINISTRADOR (JOIN de ventas)
SELECT p.estado, COUNT(*) AS pedidos, SUM(d.cantidad * d.precio_unitario) AS total
FROM pedidos p
JOIN pedido_detalle d ON d.id_pedido = p.id_pedido
GROUP BY p.estado;

-- Movimientos del día para el concesionario
SELECT p.folio, p.fecha, p.estado, u.telefono, pr.nombre AS producto, d.cantidad, d.precio_unitario
FROM pedidos p
JOIN usuarios u ON u.id = p.id_usuario
JOIN pedido_detalle d ON d.id_pedido = p.id_pedido
JOIN productos pr ON pr.id_producto = d.id_producto
ORDER BY p.fecha DESC
LIMIT 10;

-- Comprobación de PERFILES dentro de la APP (aquí se gestiona el permiso real del cliente):
-- Un cliente (rol cliente) que intenta una ruta de administrador da 403 y NO se ejecuta consulta en BD.
-- Un administrador en la misma ruta SI ejecuta el JOIN de arriba. Es lo mismo que verás en la demo.

-- LIMPIEZA de lo creado en la demo:
DELETE FROM pedidos WHERE folio = 'F-DEMO-001';
