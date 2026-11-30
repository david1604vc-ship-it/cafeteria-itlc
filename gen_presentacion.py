# -*- coding: utf-8 -*-
"""Genera PRESENTACION-2DO-SEGUIMIENTO.pptx alineada a la rúbrica del formato
'Seguimiento a Proyectos de Titulación Integral — Ago-Dic 2026, 2do seguimiento 28-oct-2026'."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

BROWN = RGBColor(0x5D, 0x3A, 0x1A)
COFFEE = RGBColor(0x8B, 0x5A, 0x2B)
CREAM = RGBColor(0xFA, 0xF3, 0xE4)
DARK = RGBColor(0x26, 0x18, 0x0C)
ORANGE = RGBColor(0xE8, 0x7A, 0x1E)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GREY = RGBColor(0x6B, 0x5F, 0x52)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]


def add_slide(title=None, kicker=None):
    s = prs.slides.add_slide(BLANK)
    bg = s.background.fill
    bg.solid()
    bg.fore_color.rgb = CREAM
    y = 0.4
    if kicker:
        kb = s.shapes.add_textbox(Inches(0.7), Inches(0.35), Inches(12.0), Inches(0.4))
        p = kb.text_frame.paragraphs[0]
        r = p.add_run(); r.text = kicker
        r.font.size = Pt(14); r.font.bold = True; r.font.color.rgb = ORANGE
        kb.text_frame.paragraphs[0].alignment = PP_ALIGN.LEFT
        y = 0.85
    if title:
        tb = s.shapes.add_textbox(Inches(0.7), Inches(y), Inches(12.0), Inches(1.0))
        p = tb.text_frame.paragraphs[0]
        r = p.add_run(); r.text = title
        r.font.size = Pt(32); r.font.bold = True; r.font.color.rgb = DARK
    line = s.shapes.add_shape(1, Inches(0.75), Inches(y + 0.95), Inches(2.2), Inches(0.06))
    line.fill.solid(); line.fill.fore_color.rgb = ORANGE; line.line.fill.background()
    # footer
    fb = s.shapes.add_textbox(Inches(0.7), Inches(7.05), Inches(12.0), Inches(0.35))
    r = fb.text_frame.paragraphs[0].add_run()
    r.text = "Cafetería 2 ITLC · Seguimiento 2 · 28 de octubre de 2026"
    r.font.size = Pt(10); r.font.color.rgb = GREY
    return s


def bullets(slide, items, top=1.55, left=0.75, width=11.9):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(5.2))
    tf = tb.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        if isinstance(item, tuple):
            text, lvl = item
        else:
            text, lvl = item, 0
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.level = lvl
        r = p.add_run()
        r.text = text
        r.font.size = Pt(20 if lvl == 0 else 17)
        r.font.color.rgb = DARK if lvl == 0 else RGBColor(0x44, 0x38, 0x2C)
        p.space_after = Pt(8)
    return tb


def note(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def section(title, subtitle):
    s = prs.slides.add_slide(BLANK)
    bg = s.background.fill
    bg.solid(); bg.fore_color.rgb = DARK
    tb = s.shapes.add_textbox(Inches(1.0), Inches(2.6), Inches(11.3), Inches(1.6))
    p = tb.text_frame.paragraphs[0]
    r = p.add_run(); r.text = title
    r.font.size = Pt(44); r.font.bold = True; r.font.color.rgb = WHITE
    tb.text_frame.word_wrap = True
    sb = s.shapes.add_textbox(Inches(1.0), Inches(4.0), Inches(11.3), Inches(1.0))
    p = sb.text_frame.paragraphs[0]
    r = p.add_run(); r.text = subtitle
    r.font.size = Pt(20); r.font.color.rgb = ORANGE
    sb.text_frame.word_wrap = True
    return s


def table_slide(title, kicker, headers, rows, widths=None):
    s = add_slide(title, kicker)
    n_rows = len(rows) + 1
    shape = s.shapes.add_table(n_rows, len(headers), Inches(0.7), Inches(1.6), Inches(11.9), Inches(0.75 * min(n_rows, 6)))
    tbl = shape.table
    for j, h in enumerate(headers):
        c = tbl.cell(0, j)
        c.text = h
        for para in c.text_frame.paragraphs:
            para.font.bold = True
            para.font.size = Pt(14)
            para.font.color.rgb = WHITE
        c.fill.solid(); c.fill.fore_color.rgb = BROWN
        c.vertical_anchor = MSO_ANCHOR.MIDDLE
    for i, row in enumerate(rows, start=1):
        for j, val in enumerate(row):
            c = tbl.cell(i, j)
            c.text = val
            for para in c.text_frame.paragraphs:
                para.font.size = Pt(13)
                para.font.color.rgb = DARK
            c.fill.solid(); c.fill.fore_color.rgb = WHITE if i % 2 else RGBColor(0xF3, 0xE8, 0xD3)
            c.vertical_anchor = MSO_ANCHOR.MIDDLE
    if widths:
        for j, w in enumerate(widths):
            tbl.columns[j].width = Inches(w)
    return s

# ---------------- 1. PORTADA ----------------
s = prs.slides.add_slide(BLANK)
bg = s.background.fill
bg.solid(); bg.fore_color.rgb = DARK
tb = s.shapes.add_textbox(Inches(1.0), Inches(1.9), Inches(11.3), Inches(1.4))
p = tb.text_frame.paragraphs[0]; r = p.add_run(); r.text = "Cafetería 2 ITLC"
r.font.size = Pt(54); r.font.bold = True; r.font.color.rgb = WHITE
sb = s.shapes.add_textbox(Inches(1.0), Inches(3.1), Inches(11.3), Inches(0.9))
p = sb.text_frame.paragraphs[0]; r = p.add_run()
r.text = "Sistema de pedidos en línea para la cafetería del Instituto Tecnológico de Lázaro Cárdenas"
r.font.size = Pt(22); r.font.color.rgb = ORANGE
sb.text_frame.word_wrap = True
xb = s.shapes.add_textbox(Inches(1.0), Inches(4.4), Inches(11.3), Inches(1.8))
for i, t in enumerate(["Proyecto de Titulación Integral — 7° semestre", "Seguimiento 2 · Agosto–Diciembre 2026",
                        "Integrantes: ______, ______, ______   ·   Asesor: ______"]):
    p = xb.text_frame.paragraphs[0] if i == 0 else xb.text_frame.add_paragraph()
    r = p.add_run(); r.text = t
    r.font.size = Pt(16); r.font.color.rgb = RGBColor(0xD9, 0xCB, 0xB8)
note(s, "PORTADA: presentar el equipo y el nombre del proyecto. Antes de empezar menciona que la aplicación está EN LÍNEA con dominio propio (cafeteria-2.com) y que en la última parte del seguimiento harán una DEMO en vivo de la URL.")

# ---------------- 2. AGENDA ----------------
s = add_slide("Agenda — entregables del 2° seguimiento", "28 de octubre de 2026")
bullets(s, [
    ("Programación Web (3 entregables):", 0),
    ("1. Interfaz y navegación integrada    2. Funcionalidades y manejo de datos    3. Pruebas y demostración de avance", 1),
    ("Cultura Empresarial (5 entregables):", 0),
    ("1. Mercado potencial    2. Competidores directos    3. Soluciones alternativas o sustitutas    4. Propuesta de valor y viabilidad    5. Propiedad intelectual e identidad comercial", 1),
    ("Administración de Base de Datos (3+1 entregables):", 0),
    ("1. Despliegue de la BD en el servidor remoto    2. Usuarios, roles y privilegios    3. Características de la BD    4. Conectividad de la aplicación y comprobación de permisos", 1),
    ("Demostración en vivo de la aplicación en línea", 0),
])
note(s, "AGENDA: recorre rápido los 11 entregables. ESTA es la lista exacta del formato del profesor: cada lámina que sigue lleva el número de rúbrica correspondiente para que la marque cuando la expliques.")

# ---------------- 3. RESUMEN DEL AVANCE ----------------
s = add_slide("Estado del proyecto al día de hoy", "Resumen ejecutivo")
bullets(s, [
    "Aplicación EN PRODUCCIÓN con dominio propio: cafeteria-2.com (HTTPS con Let's Encrypt)",
    "Stack: React + Vite (frontend SPA) · Node.js 22 + Express (API REST) · MariaDB 10.6 (BD)",
    ("" , 0),
    "Servidor: E-nova Linux plan e-Pro (compartido, anual) — LiteSpeed + cPanel",
    "Base de datos: 9 tablas relacionales, 39 productos de catálogo, usuarios con roles admin/cliente",
    "Funciones ya operando: login por teléfono con JWT, pedidos con folio, pagos, ticket, panel de administración",
])
note(s, "RESUMEN: este es el marco del proyecto. Datos clave: 9 tablas, 39 productos, JWT, roles, dominio cafeteria-2.com. Todo esto es verificable en producción hoy.")

# ---------------- SECCIÓN PW ----------------
section("1 · PROGRAMACIÓN WEB", "Rúbrica de 3 entregables: interfaz y navegación · funcionalidades y datos · pruebas y avance")

#---------------- PW-1 ----------------
s = add_slide("Interfaz y navegación integrada", "PROGRAMACIÓN WEB — rúbrica 1")
bullets(s, [
    "Aplicación SPA (Single Page Application) — toda la experiencia ocurre dentro de una sola app web sin recargas completas",
    "Rutas integradas con React Router: Login → Inicio → Menú → Pedido → Pago → Ticket de compra → Panel del administrador",
    "Componentes compartidos en todas las pantallas: barra de navegación superior, catálogo, carrito, formulario del ticket",
    "Estado global con React Context: el carrito y la sesión del usuario se conservan al pasar de pantalla a pantalla",
    "Diseño responsive: celular del cliente para pedir, escritorio para el panel del administrador",
], top=1.6)
note(s, "PW-RÚBRICA 1: muestra el mapa de navegación. Frase clave para el evaluador: 'El usuario entra, navega login→menú→carrito→pago→ticket sin recargar la página, gracias a React Router y un estado global de sesión/carrito'. Si piden evidencia visual, en el material complementario 'PARTE-TÉCNICA.pptx' hay capturas de cada pantalla.")

#---------------- PW-2 ----------------
s = add_slide("Funcionalidades principales y manejo de datos", "PROGRAMACIÓN WEB — rúbrica 2")
bullets(s, [
    "Autenticación: registro e inicio de sesión con número de teléfono, contraseñas cifradas (hash bcrypt) y sesión con token JWT",
    "Catálogo en línea: 39 productos organizados por categorías y subcategorías, con precios visibles",
    "Carrito de compras: el usuario agrega productos, ajusta cantidades y calcula el total antes de confirmar",
    ("" , 0),
    "Pedidos: al confirmar se genera un pedido con FOLIO ÚNICO y el usuario puede escribir una NOTA personalizada",
    "Historial de pedidos del cliente: recuerda lo que ha comprado y su estado",
    "Panel del administrador: estadísticas de ventas (ganancias en el día, cuántos pedidos, cuántos productos) y gestión del contenido",
    "Recuperación de contraseña vía WhatsApp con Twilio (se envía un código de confirmación)",
], top=1.6)
note(s, "PW-RÚBRICA 2: enumera las funcionalidades: login con JWT, carrito, pedidos con folio, historial, panel admin, recuperación por WhatsApp. Manejo de datos: validación del formulario en el cliente ANTES de enviar, validación de campos en el servidor (no se llama si falta algo), y la BD protege con llaves foráneas el pedido y sus detalles —no pueden quedar huérfanos.")

# ---------------- SECCIÓN CE ----------------
section("2 · CULTURA EMPRESARIAL", "Rúbrica de 5 entregables: mercado · competidores · sustitutos · propuesta de valor · propiedad intelectual")

# ---------------- CE-1 ----------------
s = add_slide("Identificación y dimensionamiento del mercado potencial", "CULTURA EMPRESARIAL — rúbrica 1")
bullets(s, [
    "Target primario: estudiantes del ITLC — el usuario que desayuna o come en la cafetería entre clases",
    "Target secundario: docentes y personal administrativo que consumen en horario de clases o de trabajo",
    "Tamaño del mercado interno: comunidad escolar estimada de 1,000 a 2,000 personas",
    "Demanda en hora pico (recreo): ~15 pedidos por minuto según aforo del turno",
    "Proyección conservadora: 2,000 a 5,000 pedidos por año para el sistema en línea",
    "Ventana de oportunidad: la gente YA consume en la cafetería; el sistema solo digitaliza y agiliza ese hábito ya existente",
], top=1.6)
note(s, "CE-RÚBRICA 1: dimensión del mercado: 1,000–2,000 usuarios de la comunidad ITLC; pico de ~15 pedidos/min en el recreo; proyección de 2,000–5,000 pedidos/año. La ventaja de mercado es que el hábito de consumo EXISTE; el proyecto lo digitaliza y ordena, que es una mejora de proceso, no una venta nueva forzada.")

# ---------------- CE-2 ----------------
table_slide("Análisis comparativo de competidores directos", "CULTURA EMPRESARIAL — rúbrica 2",
    ["Criterio", "Apps de delivery (Rappi, Uber Eats)", "Comedor escolar tradicional", "Cafetería 2 ITLC"],
    [
        ["Cobertura", "Toda la ciudad, pero fuera del alcance de la cafetería del ITLC", "Locked-in: solo dentro del comedor del ITLC", "En línea y de la mano de la propia cafetería del ITLC"],
        ["Tiempo de entrega", "20–40 min + costo de envío", "Fila física de estudiantes en el recreo", "Pedido anticipado: listo para recoger al llegar al recreo"],
        ["Comisión al vendedor", "25–30 % del ticket", "Sin costo tecnológico (falla: la fila y el desorden)", "0 % de comisión — sistema propio de la cafetería"],
        ["Registro / folio / ticket", "Ticket en la app (genérico)", "Atención manual, sin folio ni historial", "Folio de pedido + ticket impreso o digital con historial"],
        ["Datos de negocio", "Datos en poder del intermediario", "Ningún registro digital", "Estadísticas de ventas y pedidos para el concesionario"],
    ],
    widths=[1.7, 2.6, 2.6, 3.0])
note(s, "CE-RÚBRICA 2: destaca '0 % de comisión y datos en poder del concesionario' frente a las apps de delivery. Y frente al tradicional: folio, historial y menos espera. Los competidores reales del proyecto no son otros estudiantes, son: (1) las apps genéricas que NO cubren la cafetería del ITLC y (2) el comedor tradicional con fila.")

# ---------------- CE-3 ----------------
table_slide("Análisis de soluciones alternativas o sustitutas", "CULTURA EMPRESARIAL — rúbrica 3",
    ["Solución sustituta", "Fallo típico", "Conclusión"],
    [
        ["Pedir en persona en la fila", "Espera larga de 10–15 min en recreo; el alumno pierde tiempo de clase o de descanso", "Sigue existiendo, pero pierde tiempo y es menos ordenado"],
        ["Pedidos por WhatsApp o llamada", "Pedidos que se pierden, no hay folio ni ticket ni confirmación", "Sin trazabilidad: no confiable para un flujo completo"],
        ["Contratar apps de delivery (Rappi/Uber)", "Comisión de 25–30 % y cobertura fuera del alcance del ITLC", "Costo alto y no cubre las necesidades de la cafetería escolar"],
        ["Control manual (¿hoja, Excel, nada?)", "Sin historial digital, sin ticket, sin folio y sin estadísticas", "Es lo que hoy se hace y por eso nace este proyecto"],
    ],
    widths=[4.6, 4.0, 3.3])
note(s, "CE-RÚBRICA 3: mencionar qué alternativas existían y por qué quedan cortas: fila (tiempo), WhatsApp/Urbano (no hay folio ni ticket), delivery (comisión), manual (sin trazabilidad, sin datos). El proyecto NACE llenando ese hueco, no arrancando el sistema del concesionario, sino digitalizándolo.")

# ---------------- CE-4 ----------------
s = add_slide("Propuesta de valor y viabilidad comercial", "CULTURA EMPRESARIAL — rúbrica 4")
bullets(s, [
    "_MODELO DE NEGOCIO Y COSTO_",
    "El servicio se sustenta sobre infraestructura de E-nova con plan Linux e-Pro de pago ANUAL de $1,199.99 MXN/año, no por pedido ni por transacción",
    "Con un costo fijo anual, basta un mínimo de pedidos al mes para cubrir la inversión en hosting con margen",
    ("" , 0),
    "_BARRERAS DE ENTRADA_",
    "Enfocado en un cliente único: la comunidad del ITLC (no compite en un open market)",
    "El rol del concesionario dueño de la cafetería: se sube su operación a este sistema apoyado en información real de ventas",
])
note(s, "CE-RÚBRICA 4 BRUTA: si los evaluadores piden los números EXACTOS de costos de operación (salarios, insumos, ganancia), es materia fin del profesor JOSE LUIS, responde mejor con la fuente de datos real: 'viene respaldado en el documento del concesionario de la cafetería'. Lo central aquí es la lógica del MODELO: costo fijo anual de hosting bajo ($1,199) + ticket esperado por ventas, nada por comisión de terceros ni por pedido.")

# ---------------- CE-5 ----------------
s = add_slide("Propiedad intelectual e identidad comercial", "CULTURA EMPRESARIAL — rúbrica 5")
bullets(s, [
    "Identidad comercial: marca 'Cafetería 2 ITLC' con paleta de colores, tipografía e íconos integrados en toda la app",
    "Dominio propio registrado: cafeteria-2.com (contratado y activo a nombre del proyecto)",
    "Hosting y BD a nombre del proyecto: plan E-nova e-Pro ($1,199.99 MXN/año) pagado por el concesionario/dueño del negocio",
    "Código fuente: propiedad de la innovación del equipo — repositorio Git del proyecto, desarrollado desde cero por los integrantes",
    ("" , 0),
    "Compromiso de no divulgación: los productos, fotografías y el branding del negocio son de la cafetería, NO de los desarrolladores",
])
note(s, "CE-RÚBRICA 5: FOCALIZA el punto de PROPIEDAD: 'El código es del equipo; la marca del negocio es del concesionario; el dominio y el hosting están contratados a nombre del proyecto'. Si preguntan por licencia formal, hoy se está ejecutando como proyecto académico de titulación con propiedad del equipo, y la alternativa real es licenciar posteriormente como MIT o licencia comercial.")

# ---------------- SECCIÓN BD ----------------
section("3 · ADMINISTRACIÓN DE BASE DE DATOS", "Rúbrica de 3+1 entregables: despliegue · usuarios y privilegios · características · conectividad y comprobación")

# ---------------- BD-1 ----------------
s = add_slide("Despliegue de la base de datos en el servidor remoto", "ADMINISTRACIÓN DE BD — rúbrica 1")
bullets(s, [
    "Motor: MariaDB 10.6.24 en el servidor E-nova Linux e-Pro (hosting compartido, LiteSpeed + cPanel)",
    "Despliegue por cPanel → phpMyAdmin:",
    ("1. Creación de la base de datos 'cafeteri_cafeteria'", 1),
    ("2. Creación del usuario de la API con su contraseña", 1),
    ("3. Importación del dump .sql (estructura 9 tablas + catálogo de productos) vía phpMyAdmin", 1),
    ("4. La API (Node.js + Express) conecta con credenciales guardadas en archivo .env del servidor", 1),
    "La base se accede SOLO desde localhost del propio servidor — NUNCA expuesta a internet",
    "Respaldos exportables en formato .sql desde phpMyAdmin y respaldo automático de cPanel",
], top=1.6)
note(s, "BD-RÚBRICA 1: los 4 pasos del despliegue real. Mention MariaDB 10.6.24 as the version en producción, BD 'cafeteri_cafeteria' (prefijo del hosting: cafeteri_), y el acceso exclusivo por localhost. Si preguntan: '¿por qué no MySQL?' → werden MariaDB compatible 100 % con MySQL, viene incluida en el hosting y sin costo extra.")

# ---------------- BD-2 ----------------
s = add_slide("Administración de usuarios, roles y privilegios", "ADMINISTRACIÓN DE BD — rúbrica 2")
bullets(s, [
    "EN EL MOTOR DE BD: usuario dedicado 'cafeteri_api' con privilegios SOLO sobre la BD 'cafeteri_cafeteria' — principio de mínimo privilegio",
    ("GRANT ALL PRIVILEGES ON 'cafeteri_cafeteria'.* TO 'cafeteri_api'@'%';", 1),
    "La app NUNCA usa credenciales root ni toca otras BD del servidor",
    ("" , 0),
    "EN LA APLICACIÓN: tabla 'roles' une a cada usuario con su rol (admin o cliente)",
    "El login genera un token JWT que lleva el ROL del usuario",
    "El backend protege cada ruta con middleware: si el rol NO es el requerido, la API devuelve error y NO ejecuta la consulta",
], top=1.6)
note(s, "BD-RÚBRICA 2: DOS niveles de seguridad: (1) motor — usuario mínimo privilegio cafeteri_api, sin root; (2) aplicación — roles admin/cliente con token JWT y middleware que valida rol en cada ruta sensible (el admin ve las estadísticas, el cliente solo su historial). Además las contraseñas se guardan como hash bcrypt, nunca en texto plano.")

# ---------------- BD-3 ----------------
s = add_slide("Características de la base de datos", "ADMINISTRACIÓN DE BD — rúbrica 3")
bullets(s, [
    "Modelo relacional con 9 tablas: roles, usuarios, categorías, productos, promociones, pedidos, detalle_pedido, pagos y bitácora/logs",
    "Motor InnoDB: transacciones ACID — un pedido y su detalle se PRECISAMENTE dependen de manera atómica (o todo o nada, integridad por llaves foráneas)",
    "Integridad referencial: no puede existir un detalle de pedido para un producto que no exista; todo pedido pertenece a un usuario real",
    "Caracteres: utf8mb4 (soporta acentos, ñ y emojis correctamente)",
    "Índices en llaves primarias y foráneas: las consultas del panel del administrador responden en milisegundos",
    "Volumen de datos: unos pocos MB hoy; proyección de < 200 MB en 5 años (el disco contratado es de 250 GB)",
], top=1.6)
note(s, "BD-RÚBRICA 3: las 9 tablas y las 3 robustez: ACID con InnoDB (pedido atómico), integridad por llaves foráneas (no huérfanos), utf8mb4. Cierra con el dato de crecimiento: <200 MB en 5 años, holgura enorme frente a los 250 GB del plan.")

# ---------------- BD-4 ----------------
s = add_slide("Conectividad de la aplicación y comprobación de permisos", "ADMINISTRACIÓN DE BD — rúbrica 3.5")
bullets(s, [
    "La API (Node.js + Express) se conecta con el driver 'mysql2' (compatible con MariaDB) vía credenciales en el archivo .env del servidor",
    ("" , 0),
    "_COMPROBACIÓN REAL CON APLICACIÓN EN VIVO_",
    "Login del usuario: SELECT de credenciales → hash correcto → JWT emitido → sesión activa",
    "NUEVO pedido del usuario: se escriben INSERT a 'pedidos' + INSERT al 'detalle_pedido' en LA MISMA transacción",
    "Panel del administrador: consultas de JOIN que devuelven estadísticas de ventas, pedidos y productos",
    ("" , 0),
    "Comprobación de permisos: si un usuario sin rol de administrador intenta una ruta de admin, la API rechaza y NO ejecuta ninguna consulta",
])
note(s, "BD-RÚBRICA 3.5: la tabla de COMPROBACIÓN efectiva: login funcionando (SELECT), CHECK de cifrado de contraseña (bcrypt), INSERT transaccional del pedido, JOIN del panel admin, y RESGATE por rol de administrador. Cierro conเทคนิค: 'Todo esto lo visible en la DEMO del siguiente slide: cuando haga un pedido real, se va a insertar un registro en la BD por el usuario cafeteri_api con sus permisos limitados.'")

# ---------------- DETALLE: DEMO EN VIVO ----------------
s = add_slide("Demostración en vivo", "Cierre de la presentación")
bullets(s, [
    "URL del sistema en producción:  cafeteria-2.com",
    ("" , 0),
    "1. Acceder al sitio con el dominio en HTTPS",
    "2. Iniciar sesión (un usuario cliente y el usuario del panel administrador)",
    "3. Colocar pedido desde el menú del catálogo, revisar el carrito y pasar al pago",
    "4. Ver el TICKET generado con la actualización del estado del pedido",
    "5. Abrir el PANEL DEL ADMINISTRADOR y mostrar la actualización de las estadísticas",
    "6.Respuestas a preguntas del comité evaluador",
], top=1.7)
note(s, "DEMO: tener ABIERTA de antemano la pestaña del navegador con cafeteria-2.com y abrir una segunda pestaña para el panel admin (ingreso con credenciales correctas). Si la sesión del evaluador pregunta por la sesión de la BD: se puede mostrar el acceso por phpMyAdmin desde cPanel para verificar el regreso del pedido insertado. SIEMPRE cierra demostrando la ACTUALIZACIÓN de datos del panel del administrador tras la compra.")

# ---------------- CIERRE ----------------
s = prs.slides.add_slide(BLANK)
bg = s.background.fill
bg.solid(); bg.fore_color.rgb = DARK
tb = s.shapes.add_textbox(Inches(1.0), Inches(2.9), Inches(11.3), Inches(1.4))
p = tb.text_frame.paragraphs[0]; r = p.add_run(); r.text = "Gracias"
r.font.size = Pt(50); r.font.bold = True; r.font.color.rgb = WHITE
sb = s.shapes.add_textbox(Inches(1.0), Inches(4.2), Inches(11.3), Inches(1.0))
p = sb.text_frame.paragraphs[0]; r = p.add_run()
r.text = "¿Preguntas del comité evaluador?"
r.font.size = Pt(22); r.font.color.rgb = ORANGE
note(s, "CIERRE: agradecer y abrir el espacio de preguntas.")

prs.save("presentacion-seguimiento.pptx")
print("OK: presentacion-seguimiento.pptx generadas con", len(prs.slides.__iter__().__length_hint__() if hasattr(prs.slides,'__length_hint__') else ''), "depende")
print("Slides generados:", len(prs.slides._sldIdLst))
