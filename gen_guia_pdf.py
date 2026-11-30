# -*- coding: utf-8 -*-
"""Genera GUIA-FACIL-BD.pdf: demo de BD en phpMyAdmin, bien simple.

Formato tentado: dialogos cortos + cajas de pasos. Cada PARTE ocupa 1 pagina.
"""
from fpdf import FPDF

BROWN = (93, 58, 26)
CREAM = (250, 243, 228)
ORANGE = (232, 122, 30)
DARK = (38, 24, 12)
WHITE = (255, 255, 255)
GREY = (110, 100, 90)

pdf = FPDF("P", "mm", "A4")
pdf.set_auto_page_break(auto=True, margin=18)

LH_TITLE = 10        # alto del titulo de paso
LH_CODE = 4.6        # alto de cada linea de codigo
PAD_CODE = 4
LH_SEE = 4.4         # alto de renglon del "Veras"
GAP = 3              # separacion entre pasos


def header(title):
    pdf.add_page()
    pdf.set_fill_color(*CREAM)
    pdf.rect(0, 0, 210, 297, "F")
    pdf.set_font("Helvetica", "B", 20)
    pdf.set_text_color(*DARK)
    pdf.set_xy(15, 11)
    pdf.cell(0, 10, title)
    pdf.set_draw_color(*ORANGE)
    pdf.set_line_width(1.2)
    pdf.line(15, 23, 70, 23)


def footer():
    pdf.set_auto_page_break(False)
    pdf.set_y(-13)
    pdf.set_font("Helvetica", "", 8)
    pdf.set_text_color(*GREY)
    pdf.cell(0, 6, "Cafeteria 2 ITLC  ·  Demo de Base de Datos  ·  GUIA-FACIL", align="C")
    pdf.set_auto_page_break(auto=True, margin=18)


def step(num, title, code_lines=None, see=None, tip=None):
    y = pdf.get_y()
    # numero en circulito naranja
    pdf.set_fill_color(*ORANGE)
    pdf.set_text_color(*WHITE)
    pdf.set_font("Helvetica", "B", 13)
    pdf.set_xy(15, y)
    pdf.cell(8, 7, str(num), align="C", fill=True)
    # titulo del paso
    pdf.set_text_color(*DARK)
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_xy(26, y)
    pdf.cell(0, 7, title)
    pdf.set_y(y + 9)

    if code_lines:
        h = LH_CODE * len(code_lines) + PAD_CODE
        pdf.set_fill_color(*WHITE)
        pdf.set_draw_color(*ORANGE)
        pdf.set_line_width(0.4)
        pdf.rect(15, pdf.get_y(), 180, h, "DF")
        pdf.set_font("Courier", "", 8)
        pdf.set_text_color(*DARK)
        pdf.set_xy(18, pdf.get_y() + 2)
        pdf.multi_cell(174, LH_CODE, "\n".join(code_lines))
        pdf.set_y(pdf.get_y() + 2)

    if see:
        pdf.set_font("Helvetica", "", 8.5)
        pdf.set_text_color(*GREY)
        pdf.set_x(15)
        pdf.multi_cell(180, LH_SEE, "VERAS:  " + see)
        pdf.set_y(pdf.get_y() + 1)

    if tip:
        pdf.set_font("Helvetica", "BI", 8.5)
        pdf.set_text_color(*BROWN)
        pdf.set_x(15)
        pdf.multi_cell(180, LH_SEE, "TIP:  " + tip)
        pdf.set_y(pdf.get_y() + 1)

    pdf.set_y(pdf.get_y() + GAP)


def section_intro(text):
    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(*GREY)
    pdf.set_x(15)
    pdf.multi_cell(180, 4.4, text)
    pdf.set_y(pdf.get_y() + 4)


# ================= PAGINA 1 · PORTADA =================
pdf.set_fill_color(*DARK)
pdf.add_page()
pdf.rect(0, 0, 210, 297, "F")
pdf.set_text_color(*WHITE)
pdf.set_font("Helvetica", "B", 30)
pdf.set_xy(20, 55)
pdf.cell(0, 12, "DEMO DE BD - GUIA FACIL")
pdf.set_font("Helvetica", "", 14)
pdf.set_text_color(*ORANGE)
pdf.set_xy(20, 74)
pdf.multi_cell(170, 7, "Todo se hace con 3 acciones:\n1) COPIAR un bloque  2) PEGAR en el cuadro SQL  3) clic en Continuar")

# caja "antes de empezar"
pdf.set_fill_color(*CREAM)
pdf.set_draw_color(*ORANGE)
pdf.set_line_width(0.6)
pdf.rect(18, 110, 174, 58, "DF")
pdf.set_text_color(*DARK)
pdf.set_font("Helvetica", "B", 13)
pdf.set_xy(24, 114)
pdf.cell(0, 8, "ANTES DE EMPEZAR")
pdf.set_font("Helvetica", "", 10.5)
steps_prev = [
    "1.  Abre el archivo CONSULTAS-BD.sql (esta en la misma carpeta).",
    "2.  En phpMyAdmin clic en cafeteri_cafeteria (panel de la izquierda),",
    "     NUNCA uses la pestaña SQL del servidor entero.",
    "3.  Se abre el cuadro grande 'Ejecute la(s) consulta(s) SQL'.",
]
yy = 126
for ln in steps_prev:
    pdf.set_xy(24, yy)
    pdf.cell(0, 5.5, ln)
    yy += 6

pdf.set_font("Helvetica", "B", 12)
pdf.set_text_color(*ORANGE)
pdf.set_xy(20, 190)
pdf.multi_cell(170, 6, "Ahi dentro copias los bloques EN ORDEN (Paso 1, 2, 3...).\nCada bloque trae abajo lo que VERAS, para que sepas que es correcto.")
footer()

# ================= PAGINA 2 · PARTE 1 (RUBRICA 1) =================
header("PARTE 1 · Que BD es y que datos tiene")
section_intro("Corresponde a RUBRICA 1 (Despliegue en servidor remoto): con estos pasos muestras que la BD VIVE en un servidor real y tiene datos de verdad.")

step(1, "Version de la base de datos", [
    "SELECT @@version AS version_mariadb, @@hostname AS servidor, @@version_compile_os AS sistema_operativo;",
], see="Un solo renglon: version EXACTA de MariaDB, servidor y sistema. Dilo: 'la BD esta en el servidor remoto, version X.Y'.")

step(2, "Cuantos datos reales tienes", [
    "SELECT COUNT(*) FROM productos;",
    "SELECT COUNT(*) FROM usuarios;",
    "SELECT COUNT(*) FROM pedidos;",
], see="Tres numeros grandes: productos, usuarios y pedidos. Si un numero es 0: 'esa tabla se llena sola con los pedidos de la app'.")

step(3, "Muestra productos reales", [
    "SELECT nombre, precio FROM productos LIMIT 10;",
], see="Un listado con nombres y precios: ES tu catalogo en vivo. Con esto queda cubierto 'consultas que recuperen datos reales'.")

step(4, "Roles de la aplicacion (RUBRICA 2)", [
    "SELECT * FROM roles;",
    "",
    "SELECT u.telefono, r.nombre AS rol",
    "FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol LIMIT 10;",
], see="Primera lista: los roles que existen (admin, cliente). Segunda: telefonos con su rol. Frase: 'cada usuario tiene UNA funcion definida por su rol'.")
footer()

# ================= PAGINA 3 · PARTE 2 (DEMO ESTRELLA) =================
header("PARTE 2 · La demo estrella del maestro")
section_intro("Aqui rompes algo con intencion para que la BD SE DEFENDA SOLA (llaves foraneas) y luego muestras transacciones ACID.")

step(5, "NO se pueden guardar datos falsos (ERROR 1452)", [
    "INSERT INTO pedido_detalle (id_pedido, id_producto, cantidad, precio_unitario)",
    "VALUES (1, 999999, 1, 10.00);   -- el producto 999999 NO existe",
], see="phpMyAdmin marcara ERROR en rojo: ¡ESO ES LO QUE QUEREMOS! Lee el error en voz alta: 'la BD lo RECHAZO porque la llave foranea bloqueo un producto inexistente'.")

step(6, "Transaccion ACID: todo o nada", [
    "START TRANSACTION;",
    "INSERT INTO pedidos (id_usuario, folio, estado, nota)",
    "VALUES (1, 'F-DEMO-001', 'pendiente', 'demo en clase');",
    "SET @folio := LAST_INSERT_ID();",
    "INSERT INTO pedido_detalle (id_pedido, id_producto, cantidad, precio_unitario)",
    "VALUES (@folio, 1, 2, 45.00);",
    "COMMIT;",
], see="Sin error. Explica: 'si algo falla a mitad, ROLLBACK y NADA se guarda; si todo va bien, COMMIT y TODO se guarda junto'.")

step(7, "Comprobar que lo guardado SE PUEDE leer de vuelta", [
    "SELECT folio, estado, nota, fecha",
    "FROM pedidos WHERE folio = 'F-DEMO-001';",
], see="Se ve EL pedido que acabas de crear. Cubre la rubrica: 'los datos se guardan y se recuperan correctamente'.")

step(8, "LIMPIEZA despues de cada ensayo", [
    "DELETE FROM pedidos WHERE folio = 'F-DEMO-001';",
], see="Deja tu BD limpia. Ejecutalo SIEMPRE al acabar cada ensayo, para que la demo real empiece fresca.")
footer()

# ================= PAGINA 4 · EXTRA =================
header("EXTRA · Si el maestro pide MAS")
section_intro("Opcionales: solo si te los pide en clase. En CONSULTAS-BD.sql estan comentados o al final.")

step("A", "El usuario que usa la APP (cuenta tecnica)", [
    "SHOW GRANTS FOR 'cafeteri_api'@'localhost';   -- o @'%' si no va el primero",
], see="Los permisos de la cuenta del backend. SI phpMyAdmin da ERROR de privilegios, no es tu culpa: el hosting lo bloquea. Di: 'esa cuenta la administra cPanel y su minimo privilegio esta documentado'.")

step("B", "Crear un CONSULTOR de solo lectura EN VIVO", [
    "-- Quita los '--' para ejecutar (cambia la contrasena):",
    "-- CREATE USER 'cafeteri_consulta'@'localhost' IDENTIFIED BY 'DEMO-2026!';",
    "-- GRANT SELECT ON cafeteri_cafeteria.* TO 'cafeteri_consulta'@'localhost';",
    "-- SHOW GRANTS FOR 'cafeteri_consulta'@'localhost';",
], see="Creas frente al maestro un Consultor que Solo Lee (rubrica 2). Si luego intenta INSERT: ERROR de permisos, otra demo gratis.")

step("C", "La consulta del PANEL ADMIN (estadisticas)", [
    "SELECT p.estado, COUNT(*) AS pedidos,",
    "  SUM(d.cantidad * d.precio_unitario) AS total",
    "FROM pedidos p JOIN pedido_detalle d ON d.id_pedido = p.id_pedido",
    "GROUP BY p.estado;",
], see="Es la MISMA consulta que ejecuta tu panel del admin. Frase: 'esto es exactamente lo que la app corre por debajo'.")

step("D", "El diseno de una tabla (estructura + llaves)", [
    "SHOW CREATE TABLE pedidos;",
    "SHOW CREATE TABLE pedido_detalle;",
], see="Aparece el CREATE TABLE con llaves foraneas e indices: perfecto para 'caracteristicas de la BD' (rubrica 3).")
footer()

pdf.output("GUIA-FACIL-BD.pdf")
print("OK: GUIA-FACIL-BD.pdf, paginas:", pdf.page_no())
