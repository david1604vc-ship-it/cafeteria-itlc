# -*- coding: utf-8 -*-
"""Genera:
 - presentacion-seguimiento.pptx      (integral: PW + CE + BD, con diagrama)
 - presentacion-tecnica.pptx          (sin Cultura Empresarial, con diagrama)
Alineada a la rúbrica del formato '2do seguimiento - Ago-Dic 2026'."""
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

BROWN = RGBColor(0x5D, 0x3A, 0x1A)
CREAM = RGBColor(0xFA, 0xF3, 0xE4)
DARK = RGBColor(0x26, 0x18, 0x0C)
ORANGE = RGBColor(0xE8, 0x7A, 0x1E)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GREY = RGBColor(0x6B, 0x5F, 0x52)


def build(include_ce=True, out="presentacion-seguimiento.pptx"):
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    BLANK = prs.slide_layouts[6]

    def add_slide(title=None, kicker=None):
        s = prs.slides.add_slide(BLANK)
        bg = s.background.fill; bg.solid(); bg.fore_color.rgb = CREAM
        y = 0.4
        if kicker:
            kb = s.shapes.add_textbox(Inches(0.7), Inches(0.35), Inches(12.0), Inches(0.4))
            p = kb.text_frame.paragraphs[0]
            r = p.add_run(); r.text = kicker
            r.font.size = Pt(14); r.font.bold = True; r.font.color.rgb = ORANGE
            y = 0.85
        if title:
            tb = s.shapes.add_textbox(Inches(0.7), Inches(y), Inches(12.0), Inches(1.0))
            p = tb.text_frame.paragraphs[0]
            r = p.add_run(); r.text = title
            r.font.size = Pt(32); r.font.bold = True; r.font.color.rgb = DARK
        line = s.shapes.add_shape(1, Inches(0.75), Inches(y + 0.95), Inches(2.2), Inches(0.06))
        line.fill.solid(); line.fill.fore_color.rgb = ORANGE; line.line.fill.background()
        fb = s.shapes.add_textbox(Inches(0.7), Inches(7.05), Inches(12.0), Inches(0.35))
        r = fb.text_frame.paragraphs[0].add_run()
        r.text = "Cafetería 2 ITLC · Seguimiento 2 · 28 de octubre de 2026"
        r.font.size = Pt(10); r.font.color.rgb = GREY
        return s

    def bullets(slide, items, top=1.55, left=0.75, width=11.9):
        tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(5.2))
        tf = tb.text_frame; tf.word_wrap = True
        for i, item in enumerate(items):
            text, lvl = item if isinstance(item, tuple) else (item, 0)
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.level = lvl
            r = p.add_run(); r.text = text
            r.font.size = Pt(20 if lvl == 0 else 17)
            r.font.color.rgb = DARK if lvl == 0 else RGBColor(0x44, 0x38, 0x2C)
            p.space_after = Pt(8)
        return tb

    def note(slide, text):
        slide.notes_slide.notes_text_frame.text = text

    def section(title, subtitle):
        s = prs.slides.add_slide(BLANK)
        bg = s.background.fill; bg.solid(); bg.fore_color.rgb = DARK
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
        shape = s.shapes.add_table(n_rows, len(headers), Inches(0.7), Inches(1.6),
                                   Inches(11.9), Inches(0.75 * min(n_rows, 6)))
        tbl = shape.table
        for j, h in enumerate(headers):
            c = tbl.cell(0, j); c.text = h
            for para in c.text_frame.paragraphs:
                para.font.bold = True; para.font.size = Pt(14); para.font.color.rgb = WHITE
            c.fill.solid(); c.fill.fore_color.rgb = BROWN
            c.vertical_anchor = MSO_ANCHOR.MIDDLE
        for i, row in enumerate(rows, start=1):
            for j, val in enumerate(row):
                c = tbl.cell(i, j); c.text = val
                for para in c.text_frame.paragraphs:
                    para.font.size = Pt(13); para.font.color.rgb = DARK
                c.fill.solid()
                c.fill.fore_color.rgb = WHITE if i % 2 else RGBColor(0xF3, 0xE8, 0xD3)
                c.vertical_anchor = MSO_ANCHOR.MIDDLE
        if widths:
            for j, w in enumerate(widths):
                tbl.columns[j].width = Inches(w)
        return s

    def diagrama_slide(kicker):
        s = add_slide("¿Cómo funciona la aplicación?", kicker)
        pic = s.shapes.add_picture("diagrama-aplicacion.png", Inches(0.9), Inches(1.45),
                                   width=Inches(11.5))
        pic.line.color.rgb = GREY
        note(s, "DIAGRAMA: explica el flujo con las flechas: el usuario entra desde su celular al frontend React; el frontend llama a la API por HTTPS ( nunca la BD ); la API valida token JWT y roll, y es la ÚNICA que habla con MariaDB por localhost; la BD devuelve los datos y la API arma el JSON de respuesta. Abajo está en cadena el flujo real de un pedido: login → menú → carrito → pago → ticket → panel del admin. Si alguien pregunta '¿por qué el cliente no toca la BD?': por diseño, la API es la única capa con credenciales de BD y es la que protege reglas de negocio e integridad.")
        return s

    # ---------------- 1. PORTADA ----------------
    s = prs.slides.add_slide(BLANK)
    bg = s.background.fill; bg.solid(); bg.fore_color.rgb = DARK
    tb = s.shapes.add_textbox(Inches(1.0), Inches(1.9), Inches(11.3), Inches(1.4))
    p = tb.text_frame.paragraphs[0]; r = p.add_run(); r.text = "Cafetería 2 ITLC"
    r.font.size = Pt(54); r.font.bold = True; r.font.color.rgb = WHITE
    sb = s.shapes.add_textbox(Inches(1.0), Inches(3.1), Inches(11.3), Inches(0.9))
    p = sb.text_frame.paragraphs[0]; r = p.add_run()
    r.text = "Sistema de pedidos en línea para la cafetería del Instituto Tecnológico de Lázaro Cárdenas"
    r.font.size = Pt(22); r.font.color.rgb = ORANGE
    sb.text_frame.word_wrap = True
    if not include_ce:
        sb2 = s.shapes.add_textbox(Inches(1.0), Inches(3.75), Inches(11.3), Inches(0.5))
        p = sb2.text_frame.paragraphs[0]; r = p.add_run()
        r.text = "Presentación técnica: Programación Web · Administración de Base de Datos · Demo"
        r.font.size = Pt(14); r.font.color.rgb = GREY
    xb = s.shapes.add_textbox(Inches(1.0), Inches(4.4), Inches(11.3), Inches(1.8))
    for i, t in enumerate(["Proyecto de Titulación Integral — 7° semestre",
                           "Seguimiento 2 · Agosto–Diciembre 2026",
                           "Integrantes: ______, ______, ______   ·   Asesor: ______"]):
        p = xb.text_frame.paragraphs[0] if i == 0 else xb.text_frame.add_paragraph()
        r = p.add_run(); r.text = t
        r.font.size = Pt(16); r.font.color.rgb = RGBColor(0xD9, 0xCB, 0xB8)
    note(s, "PORTADA: presentar al equipo y el nombre del proyecto. Menciona que la app está EN LÍNEA con dominio propio (cafeteria-2.com) y que al final harán DEMO en vivo.")

    # ---------------- AGENDA ----------------
    if include_ce:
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
        note(s, "AGENDA: recorre rápido los 11 entregables. Es la lista exacta del formato: cada lámina lleva el número de rúbrica para marcarla al explicarla.")
    else:
        s = add_slide("Agenda — presentación técnica", "28 de octubre de 2026")
        bullets(s, [
            ("Diagrama: ¿cómo funciona la aplicación?", 0),
            ("Programación Web (3 entregables):", 0),
            ("1. Interfaz y navegación integrada    2. Funcionalidades y manejo de datos    3. Pruebas y demostración de avance", 1),
            ("Administración de Base de Datos (3+1 entregables):", 0),
            ("1. Despliegue de la BD en el servidor remoto    2. Usuarios, roles y privilegios    3. Características de la BD    4. Conectividad y comprobación de permisos", 1),
            ("Demostración en vivo de la aplicación en línea", 0),
        ])
        note(s, "AGENDA: versión técnica. Los entregables de Cultura Empresarial se cubren en la presentación integral/complementaria; esta se enfoca en lo técnico.")

    # ---------------- ESTADO DEL PROYECTO ----------------
    s = add_slide("Estado del proyecto al día de hoy", "Resumen ejecutivo")
    bullets(s, [
        "Aplicación EN PRODUCCIÓN con dominio propio: cafeteria-2.com (HTTPS con Let's Encrypt)",
        "Stack: React + Vite (frontend SPA) · Node.js 22 + Express (API REST) · MariaDB 10.6 (BD)",
        ("", 0),
        "Servidor: E-nova Linux plan e-Pro (compartido, anual) — LiteSpeed + cPanel",
        "Base de datos: 9 tablas relacionales, 39 productos de catálogo, usuarios con roles admin/cliente",
        "Funciones ya operando: login por teléfono con JWT, pedidos con folio, pagos, ticket, panel de administración",
    ])
    note(s, "RESUMEN: marco del proyecto. Datos clave: 9 tablas, 39 productos, JWT, roles, dominio cafeteria-2.com. Todo verificable en producción hoy.")

    # ---------------- DIAGRAMA (ambas versiones) ----------------
    diagrama_slide("Arquitectura del sistema")

    # ---------------- PROGRAMACIÓN WEB ----------------
    if include_ce:
        section("1 · PROGRAMACIÓN WEB", "Rúbrica de 3 entregables: interfaz y navegación · funcionalidades y datos · pruebas y avance")
    else:
        section("PROGRAMACIÓN WEB", "Rúbrica de 3 entregables: interfaz y navegación · funcionalidades y datos · pruebas y avance")

    s = add_slide("Interfaz y navegación integrada", "PROGRAMACIÓN WEB — rúbrica 1")
    bullets(s, [
        "Aplicación SPA (Single Page Application) — toda la experiencia ocurre dentro de una sola app web sin recargas completas",
        "Rutas integradas con React Router: Login → Inicio → Menú → Pedido → Pago → Ticket de compra → Panel del administrador",
        "Componentes compartidos en todas las pantallas: barra de navegación superior, catálogo, carrito, formulario del ticket",
        "Estado global con React Context: el carrito y la sesión del usuario se conservan al pasar de pantalla a pantalla",
        "Diseño responsive: celular del cliente para pedir, escritorio para el panel del administrador",
        "Correcciones de la primera revisión incorporadas: ajustes de diseño y consistencia señalados por el comité",
    ], top=1.6)
    note(s, "PW-RÚBRICA 1: muestra el mapa de navegación con el diagrama de la diapositiva anterior. Frase clave: 'El usuario entra, navega login→menú→carrito→pago→ticket sin recargar la página, gracias a React Router y un estado global de sesión/carrito'.")

    s = add_slide("Funcionalidades principales y manejo de datos", "PROGRAMACIÓN WEB — rúbrica 2")
    bullets(s, [
        "Autenticación: registro e inicio de sesión con número de teléfono, contraseñas cifradas (hash bcrypt) y sesión con token JWT",
        "Catálogo en línea: 39 productos organizados por categorías y subcategorías, con precios visibles",
        "Carrito de compras: el usuario agrega productos, ajusta cantidades y calcula el total antes de confirmar",
        ("", 0),
        "Pedidos: al confirmar se genera un pedido con FOLIO ÚNICO y el usuario puede escribir una NOTA personalizada",
        "Historial de pedidos del cliente: recuerda lo que ha comprado y su estado",
        "Panel del administrador: estadísticas de ventas y gestión del contenido (productos, usuarios)",
        "Recuperación de contraseña vía WhatsApp con Twilio (código de confirmación)",
        "Los datos de prueba se GUARDAN y se RECUPERAN: un pedido hecho hoy aparece en el historial del cliente y en el panel del administrador",
    ], top=1.6)
    note(s, "PW-RÚBRICA 2: enumera las funcionalidades. Manejo de datos: validación del formulario en el cliente ANTES de enviar, validación también en el servidor, y la BD protege con llaves foráneas que el pedido y sus detalles no queden huérfanos.")

    s = add_slide("Pruebas y demostración de avance", "PROGRAMACIÓN WEB — rúbrica 3")
    bullets(s, [
        "Pruebas del flujo completo: login → pedido → pago → ticket → panel del administrador",
        "Pruebas con roles distintos (cliente / administrador) y casos de error (credenciales inválidas, campos vacíos)",
        "Comprobación en producción real: HTTPS + dominio propio (cafeteria-2.com)",
        "Plan de pruebas: funcionales (flujo completo) + de roles/permisos + de validación de datos",
        "Explicación del código fuente (React / Express / SQL) y pendientes documentados para la entrega final",
        ("", 0),
        "DEMO EN VIVO al final de esta presentación",
    ], top=1.6)
    note(s, "PW-RÚBRICA 3: 'Ya probamos el flujo completo de principio a fin con usuarios reales y con ambos roles. Hoy lo van a ver en vivo en producción.' Pasa directo a la sección de BD.")

    # ---------------- CULTURA EMPRESARIAL (solo versión integral) ----------------
    if include_ce:
        section("2 · CULTURA EMPRESARIAL", "Rúbrica de 5 entregables: mercado · competidores · sustitutos · propuesta de valor · propiedad intelectual")

        s = add_slide("Identificación y dimensionamiento del mercado potencial", "CULTURA EMPRESARIAL — rúbrica 1")
        bullets(s, [
            "Target primario: estudiantes del ITLC — el usuario que desayuna o come en la cafetería entre clases",
            "Target secundario: docentes y personal administrativo",
            "Tamaño del mercado interno: comunidad escolar estimada de 1,000 a 2,000 personas",
            "Demanda en hora pico (recreo): ~15 pedidos por minuto",
            "Proyección conservadora: 2,000 a 5,000 pedidos por año",
            "Ventana de oportunidad: la gente YA consume en la cafetería; el sistema digitaliza y agiliza ese hábito ya existente",
        ], top=1.6)
        note(s, "CE-RÚBRICA 1: 1,000–2,000 usuarios; pico ~15 pedidos/min; 2,000–5,000 pedidos/año. El hábito de consumo EXISTE; el proyecto lo digitaliza.")

        table_slide("Análisis comparativo de competidores directos", "CULTURA EMPRESARIAL — rúbrica 2",
            ["Criterio", "Apps de delivery (Rappi, Uber Eats)", "Comedor escolar tradicional", "Cafetería 2 ITLC"],
            [
                ["Cobertura", "Toda la ciudad, pero fuera del alcance de la cafetería del ITLC", "Solo dentro del comedor del ITLC", "En línea y de la mano de la propia cafetería del ITLC"],
                ["Tiempo de entrega", "20–40 min + costo de envío", "Fila física en el recreo", "Pedido anticipado: listo al llegar"],
                ["Comisión al vendedor", "25–30 % del ticket", "Sin costo tecnológico (fila y desorden)", "0 % de comisión — sistema propio"],
                ["Registro / folio / ticket", "Ticket genérico en la app", "Atención manual, sin folio ni historial", "Folio + ticket con historial"],
                ["Datos de negocio", "En poder del intermediario", "Ningún registro digital", "Estadísticas para el concesionario"],
            ], widths=[1.7, 2.6, 2.6, 3.0])
        note(s, "CE-RÚBRICA 2: destaca 0 % de comisión y datos en poder del concesionario frente a apps; frente al tradicional: folio, historial y menos espera.")

        table_slide("Análisis de soluciones alternativas o sustitutas", "CULTURA EMPRESARIAL — rúbrica 3",
            ["Solución sustituta", "Fallo típico", "Conclusión"],
            [
                ["Pedir en persona en la fila", "Espera larga de 10–15 min en el recreo", "Pierde tiempo; es menos ordenado"],
                ["Pedidos por WhatsApp o llamada", "Pedidos que se pierden, sin folio ni ticket", "Sin trazabilidad: no confiable"],
                ["Contratar apps de delivery", "Comisión 25–30 % y cobertura limitada", "Costo alto y no cubre el ITLC"],
                ["Control manual", "Sin historial digital ni estadísticas", "Es lo que hoy existe: por eso nace el proyecto"],
            ], widths=[4.6, 4.0, 3.3])
        note(s, "CE-RÚBRICA 3: qué alternativas existían y por qué quedan cortas. El proyecto llena el hueco digitalizando al negocio, no sustituyéndolo.")

        s = add_slide("Propuesta de valor y viabilidad comercial", "CULTURA EMPRESARIAL — rúbrica 4")
        bullets(s, [
            "Propuesta: 'Pide desde tu celular, sáltate la fila, recoge tu pedido con folio y ticket'",
            "Beneficios al cliente: menos tiempo de espera, pedido exacto, promociones visibles",
            "Beneficios al negocio: pedidos ordenados, estadísticas de ventas, menos errores",
            ("", 0),
            "Modelo de costo: infraestructura de E-nova plan e-Pro ANUAL de $1,199.99 MXN/año (no por pedido ni comisión)",
            "Viabilidad: con costo fijo anual, un número muy bajo de pedidos al mes cubre la inversión; el resto es margen",
            "Escalabilidad: plan de 3 fases (upgrade → VPS si crece), sin reescribir la aplicación",
        ], top=1.6)
        note(s, "CE-RÚBRICA 4: modelo de costo fijo bajo + sin comisión de terceros. Si piden cifras internas de la cafetería (insumos, ganancia), esa información pertenece al concesionario; el sistema le da las estadísticas para decidirlas.")

        s = add_slide("Propiedad intelectual e identidad comercial", "CULTURA EMPRESARIAL — rúbrica 5")
        bullets(s, [
            "Identidad comercial: marca 'Cafetería 2 ITLC' con paleta, tipografía e íconos integrados en toda la app",
            "Dominio propio registrado: cafeteria-2.com (activo y a nombre del proyecto)",
            "Hosting y BD a nombre del proyecto: plan E-nova e-Pro ($1,199.99 MXN/año)",
            "Código fuente: desarrollado desde cero por el equipo, con repositorio Git propio",
            ("", 0),
            "Convenio: la marca de la cafetería es del concesionario; el software y el dominio, del equipo",
        ], top=1.6)
        note(s, "CE-RÚBRICA 5: 'El código es del equipo; la marca del negocio es del concesionario; el dominio y el hosting están a nombre del proyecto'. Licencia formal futura: MIT o comercial.")

    # ---------------- BASE DE DATOS ----------------
    section("ADMINISTRACIÓN DE BASE DE DATOS", "Rúbrica de 3+1 entregables: despliegue · usuarios y privilegios · características · conectividad y comprobación")

    s = add_slide("Despliegue de la base de datos en el servidor remoto", "ADMINISTRACIÓN DE BD — rúbrica 1")
    bullets(s, [
        "Motor: MariaDB 10.6.24 en el servidor E-nova Linux e-Pro (hosting compartido, LiteSpeed + cPanel)",
        "Despliegue por cPanel → phpMyAdmin:",
        ("1. Creación de la base de datos 'cafeteri_cafeteria'", 1),
        ("2. Creación del usuario de la API con su contraseña", 1),
        ("3. Importación del dump .sql (estructura 9 tablas + catálogo de productos) vía phpMyAdmin", 1),
        ("4. La API (Node.js + Express) conecta con credenciales guardadas en el archivo .env del servidor", 1),
        "La base se accede SOLO desde localhost del propio servidor — NUNCA expuesta a internet",
        "Respaldos exportables en formato .sql desde phpMyAdmin",
    ], top=1.6)
    note(s, "BD-RÚBRICA 1: los 4 pasos reales. MariaDB 10.6.24, BD 'cafeteri_cafeteria', acceso exclusivo por localhost. '¿Por qué no MySQL?': MariaDB es 100 % compatible, viene incluida en el hosting y sin costo extra.")

    table_slide("Roles y privilegios asignados según la función", "ADMINISTRACIÓN DE BD — rúbrica 2",
        ["Cuenta / Rol", "Privilegios asignados", "Justificación por su función"],
        [
            ["root",
             "Todos los privilegios sobre TODAS las bases del servidor",
             "Existe solo para el administrador del servidor. La aplicación NUNCA lo usa."],
            ["Administrador de la BD del proyecto",
             "Todos los privilegios, pero SOLO sobre 'cafeteri_cafeteria'",
             "Mantenimiento del esquema, respaldos .sql y phpMyAdmin — sin tocar otras BD."],
            ["CAFETERI_API (cuenta técnica / programador)",
             "Privilegios limitados a los DATOS de tablas existentes (SELECT · INSERT · UPDATE · DELETE)",
             "Es la cuenta con la que la APP se conecta. No crea ni borra tablas — mínimo privilegio."],
            ["Consultor / analista",
             "Solo lectura (GRANT SELECT) — sin derecho a modificar",
             "Para analistas de datos o reportes: ver información sin riesgo de alterarla."],
        ], widths=[3.2, 3.9, 4.8])

    s = add_slide("Roles dentro de la aplicación", "ADMINISTRACIÓN DE BD — rúbrica 2")
    bullets(s, [
        "Además del motor: la APP maneja sus propios roles con la tabla 'roles' (admin y cliente)",
        "El login genera un token JWT que lleva el ROL del usuario",
        "El backend protege cada ruta con middleware: si el rol NO es el requerido, la API rechaza y NO ejecuta la consulta",
        "Frase de la rúbrica: cada rol se asigna según lo que esa persona va a desempeñar — el cliente pide, el admin opera y analiza",
        "Las contraseñas se guardan como hash bcrypt, nunca en texto plano",
    ], top=1.6)
    note(s, "BD-RÚBRICA 2: DOS niveles: (1) motor — usuario mínimo privilegio cafeteri_api, sin root; (2) aplicación — roles admin/cliente con JWT y middleware por ruta. 'Un usuario cliente no puede ejecutar consultas de pagos ni ver estadísticas'.")

    s = add_slide("Características de la base de datos", "ADMINISTRACIÓN DE BD — rúbrica 3")
    bullets(s, [
        "Modelo relacional con 9 tablas: roles, usuarios, categorías, productos, promociones, pedidos, pedido_detalle, pagos y recuperación",
        "Motor InnoDB: transacciones ACID — un pedido y su detalle se guardan juntos o no se guardan",
        "Integridad referencial con llaves foráneas: no puede existir un detalle de pedido de un producto inexistente",
        "Caracteres: utf8mb4 (acentos, ñ y emojis correctos)",
        "Índices en llaves primarias y foráneas: las consultas del panel del administrador responden en milisegundos",
        "Volumen de datos: unos pocos MB hoy; proyección de < 200 MB en 5 años (el disco contratado es de 250 GB)",
    ], top=1.6)
    note(s, "BD-RÚBRICA 3: 9 tablas + las 3 robustez: ACID (pedido atómico), integridad por llaves foráneas, utf8mb4. Volumen < 200 MB en 5 años frente a 250 GB.")

    s = add_slide("Conectividad de la aplicación y comprobación de permisos", "ADMINISTRACIÓN DE BD — rúbrica 3.1")
    bullets(s, [
        "Arquitectura: la app NO conecta cada cliente a MySQL. La API usa UNA SOLA CUENTA TÉCNICA ('cafeteri_api'); los permisos de cada cliente se gestionan DENTRO de la app (roles + JWT)",
        "La API (Node.js + Express) se conecta a la BD remota con el driver 'mysql2' (compatible con MariaDB), credenciales en el archivo .env",
        ("", 0),
        "COMPROBACIÓN CON DIFERENTES PERFILES (pruebas con 2 cuentas distintas):",
        "Login del usuario: consulta SELECT → contraseña correcta (bcrypt) → token JWT emitido → sesión activa",
        "Pedido nuevo: INSERT a 'pedidos' + INSERT a 'pedido_detalle' EN LA MISMA transacción (ACID)",
        "Panel del administrador: consultas JOIN que devuelven estadísticas de ventas y pedidos",
        "PERFIL CLIENTE: intenta una ruta de admin → la API RECHAZA y NO se ejecuta ninguna consulta",
        "PERFIL ADMIN: misma ruta, token con rol admin → la consulta del JOIN SÍ se ejecuta y pinta las estadísticas",
    ], top=1.6)
    note(s, "BD-RÚBRICA 3.1: las comprobaciones efectivas: SELECT del login, INSERT transaccional del pedido, JOIN del panel, y rechazo por rol. 'Todo esto se ve en la DEMO: al hacer un pedido real se inserta en la BD por el usuario cafeteri_api con sus permisos limitados'.")

    # ---------------- DEMO ----------------
    s = add_slide("Demostración en vivo", "Cierre de la presentación")
    bullets(s, [
        "URL del sistema en producción:  cafeteria-2.com",
        ("", 0),
        "1. Entrar al sitio (HTTPS, dominio propio)",
        "2. Iniciar sesión con usuario cliente",
        "3. Elegir productos del menú, armar el carrito y pasar por el pago",
        "4. Ver el TICKET generado con el folio del pedido",
        "5. Abrir el PANEL DEL ADMINISTRADOR y mostrar cómo se actualizan las estadísticas",
        "6. Preguntas del comité evaluador",
    ], top=1.7)
    note(s, "DEMO: tener abiertas de antemano las pestañas del sitio y del panel admin ya autenticado. Si piden evidencia de BD: cPanel → phpMyAdmin → tabla 'pedidos' con el folio recién creado. Cierra mostrando la ACTUALIZACIÓN del panel admin tras la compra.")

    # ---------------- CIERRE ----------------
    s = prs.slides.add_slide(BLANK)
    bg = s.background.fill; bg.solid(); bg.fore_color.rgb = DARK
    tb = s.shapes.add_textbox(Inches(1.0), Inches(2.9), Inches(11.3), Inches(1.4))
    p = tb.text_frame.paragraphs[0]; r = p.add_run(); r.text = "Gracias"
    r.font.size = Pt(50); r.font.bold = True; r.font.color.rgb = WHITE
    sb = s.shapes.add_textbox(Inches(1.0), Inches(4.2), Inches(11.3), Inches(1.0))
    p = sb.text_frame.paragraphs[0]; r = p.add_run()
    r.text = "¿Preguntas del comité evaluador?"
    r.font.size = Pt(22); r.font.color.rgb = ORANGE
    note(s, "CIERRE: agradecer y abrir el espacio de preguntas.")

    try:
        prs.save(out)
        return len(prs.slides._sldIdLst), out
    except PermissionError:
        alt = out.replace(".pptx", "-actualizado.pptx")
        prs.save(alt)
        return len(prs.slides._sldIdLst), alt + "  (el original estaba abierto en PowerPoint)"

n1, f1 = build(True, "presentacion-seguimiento.pptx")
n2, f2 = build(False, "presentacion-tecnica.pptx")
print("OK", f1, "->", n1, "diapositivas")
print("OK", f2, "->", n2, "diapositivas")
