# -*- coding: utf-8 -*-
"""Genera presentacion-cultura-empresarial.pptx siguiendo la ESTRUCTURA del
Formato de 2do Seguimiento (parte de Cultura Empresarial):
1) Mercadeo potencial  2) Competidores  3) Soluciones alternativas y sustitutas
4) Propuesta de valor y viabilidad  5) Propiedad intelectual
Contenido: SOLO lo de 'Reporte de Cultura Empresaria Unidad 2' y 'Reporte Unidad 3'."""
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR

DARK = RGBColor(0x26, 0x30, 0x4F)
ACCENT = RGBColor(0x00, 0x7A, 0xB0)
CREAM = RGBColor(0xF5, 0xF7, 0xFA)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GREY = RGBColor(0x6B, 0x74, 0x84)
TEXT = RGBColor(0x1A, 0x22, 0x33)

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
        r = kb.text_frame.paragraphs[0].add_run(); r.text = kicker
        r.font.size = Pt(14); r.font.bold = True; r.font.color.rgb = ACCENT
        y = 0.85
    if title:
        tb = s.shapes.add_textbox(Inches(0.7), Inches(y), Inches(12.0), Inches(1.0))
        r = tb.text_frame.paragraphs[0].add_run(); r.text = title
        r.font.size = Pt(32); r.font.bold = True; r.font.color.rgb = TEXT
    line = s.shapes.add_shape(1, Inches(0.75), Inches(y + 0.95), Inches(2.2), Inches(0.06))
    line.fill.solid(); line.fill.fore_color.rgb = ACCENT; line.line.fill.background()
    fb = s.shapes.add_textbox(Inches(0.7), Inches(7.05), Inches(12.0), Inches(0.35))
    r = fb.text_frame.paragraphs[0].add_run()
    r.text = "OptimalFlow · Cultura Empresarial · 2° seguimiento"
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
        r.font.color.rgb = TEXT if lvl == 0 else RGBColor(0x33, 0x3E, 0x55)
        p.space_after = Pt(8)
    return tb

def note(slide, text):
    slide.notes_slide.notes_text_frame.text = text

def table_slide(title, kicker, headers, rows, widths=None, font=13, top=1.6):
    s = add_slide(title, kicker)
    n_rows = len(rows) + 1
    shape = s.shapes.add_table(n_rows, len(headers), Inches(0.7), Inches(top),
                               Inches(11.9), Inches(0.5 * min(n_rows, 7.0)))
    tbl = shape.table
    for j, h in enumerate(headers):
        c = tbl.cell(0, j); c.text = h
        for para in c.text_frame.paragraphs:
            para.font.bold = True; para.font.size = Pt(font); para.font.color.rgb = WHITE
        c.fill.solid(); c.fill.fore_color.rgb = DARK
        c.vertical_anchor = MSO_ANCHOR.MIDDLE
    for i, row in enumerate(rows, start=1):
        for j, val in enumerate(row):
            c = tbl.cell(i, j); c.text = val
            for para in c.text_frame.paragraphs:
                para.font.size = Pt(font); para.font.color.rgb = TEXT
            c.fill.solid()
            c.fill.fore_color.rgb = WHITE if i % 2 else RGBColor(0xE8, 0xEF, 0xF6)
            c.vertical_anchor = MSO_ANCHOR.MIDDLE
    if widths:
        for j, w in enumerate(widths):
            tbl.columns[j].width = Inches(w)
    return s

def pic_slide(title, kicker, imgs, texts, notes_txt):
    s = add_slide(title, kicker)
    n = len(imgs)
    w = 11.4 / n
    for i, img in enumerate(imgs):
        left = Inches(0.85 + i * (w + 0.25))
        try:
            pic = s.shapes.add_picture(img, left, Inches(1.55), width=Inches(w))
        except Exception:
            continue
        pic.line.color.rgb = GREY
        if i < len(texts):
            tb = s.shapes.add_textbox(left, Inches(5.9), Inches(w), Inches(1.1))
            tf = tb.text_frame; tf.word_wrap = True
            r = tf.paragraphs[0].add_run(); r.text = texts[i]
            r.font.size = Pt(12); r.font.color.rgb = GREY
    note(s, notes_txt)
    return s

def section(num, title, subtitle):
    s = prs.slides.add_slide(BLANK)
    bg = s.background.fill; bg.solid(); bg.fore_color.rgb = DARK
    tb = s.shapes.add_textbox(Inches(1.0), Inches(2.5), Inches(11.3), Inches(1.6))
    r = tb.text_frame.paragraphs[0].add_run(); r.text = f"{num} · {title}"
    r.font.size = Pt(44); r.font.bold = True; r.font.color.rgb = WHITE
    tb.text_frame.word_wrap = True
    sb = s.shapes.add_textbox(Inches(1.0), Inches(4.1), Inches(11.3), Inches(1.0))
    r = sb.text_frame.paragraphs[0].add_run(); r.text = subtitle
    r.font.size = Pt(20); r.font.color.rgb = ACCENT
    sb.text_frame.word_wrap = True
    note(s, f"SECCION {num}: {title}. Transición hacia este entregable del formato de seguimiento.")
    return s

# ============ 1. PORTADA ============
s = prs.slides.add_slide(BLANK)
bg = s.background.fill; bg.solid(); bg.fore_color.rgb = DARK
tb = s.shapes.add_textbox(Inches(1.0), Inches(1.6), Inches(11.3), Inches(1.3))
r = tb.text_frame.paragraphs[0].add_run(); r.text = "OptimalFlow — Estudio de mercado y formalización"
r.font.size = Pt(44); r.font.bold = True; r.font.color.rgb = WHITE
sb = s.shapes.add_textbox(Inches(1.0), Inches(2.9), Inches(11.3), Inches(0.9))
r = sb.text_frame.paragraphs[0].add_run()
r.text = "Cultura Empresarial · 2° Seguimiento de Proyectos de Titulación Integral"
r.font.size = Pt(20); r.font.color.rgb = ACCENT
sb.text_frame.word_wrap = True
xb = s.shapes.add_textbox(Inches(1.0), Inches(4.2), Inches(11.3), Inches(2.2))
lines = [
    "Equipo B: David Valencia Chávez · Susana Gómez Silva · Yazmín Castillo Guzmán",
    "Docente: Araceli Velázquez Gutiérrez  ·  Ing. en Sistemas Computacionales · 72T",
    "Octubre 2026 · Instituto Tecnológico de Lázaro Cárdenas, Michoacán",
    "Fuentes: Reporte Unidad 2 (análisis de mercado) y Reporte Unidad 3 (propiedad intelectual)",
]
for i, t in enumerate(lines):
    p = xb.text_frame.paragraphs[0] if i == 0 else xb.text_frame.add_paragraph()
    r = p.add_run(); r.text = t
    r.font.size = Pt(16); r.font.color.rgb = RGBColor(0xD8, 0xE2, 0xF0)
note(s, "PORTADA: equipo B, 2° seguimiento. Esta presentación cubre los 5 entregables de Cultura Empresarial que pide el formato: mercadeo potencial, competidores, soluciones alternativas y sustitutas, propuesta de valor y viabilidad, y propiedad intelectual.")

# ============ 2. ÍNDICE ============
s = add_slide("Índice", "Estructura según el formato de seguimiento")
bullets(s, [
    "Introducción — ¿qué es OptimalFlow?",
    "1. Mercadeo potencial — quién lo necesita y cuántos son (DENUE, Data México)",
    "2. Competidores — 10 directos analizados y 3 indirectos",
    "3. Soluciones alternativas y/o sustitutas",
    "4. Propuesta de valor y viabilidad",
    "5. Propiedad intelectual — marca y diseño industrial ante el IMPI",
    "Conclusiones y referencias",
], top=1.7)
note(s, "INDICE: estos son los entregables de Cultura Empresarial que pide el formato del 2do seguimiento; los bloques 1-4 salen del reporte de Unidad 2 y el bloque 5 del reporte de Unidad 3.")

# ============ 3. INTRODUCCIÓN ============
s = add_slide("Introducción — ¿qué es OptimalFlow?", None)
bullets(s, [
    "Sistema para que los alumnos pidan y paguen su comida desde su celular, y la cocina reciba cada orden al momento",
    "Primer cliente: la Cafetería 2 del Instituto Tecnológico de Lázaro Cárdenas",
    ("", 0),
    "La propuesta nació de observar las necesidades reales del establecimiento (guion de entrevista con la concesionaria):",
    ("¿En qué horarios hay mayor flujo de clientes?", 1),
    ("¿Cuáles son los problemas al atenderlos?", 1),
    ("¿Quiénes accederían al sistema y qué tan importante es el aspecto visual?", 1),
    ("Vía encuesta a los alumnos.", 1),
    "Con ese diagnósticoarrancó el análisis de mercado de esta presentación",
], top=1.55)
note(s, "INTRODUCCIÓN: contextualizar: app de pedidos en línea para la Cafetería 2 del ITLC. El análisis de mercado empezó con entrevista a la concesionaria (horarios pico, problemas de atención, usuarios, apariencia) y encuesta a alumnos.")

# ============ BLOQUE 1 ============
section("1", "Mercadeo potencial", "¿Quién necesita el producto, quién pagaría y cuántos clientes hay?  — Reporte Unidad 2")

s = add_slide("¿A quién le servimos? (mercado objetivo)", "1 · Mercadeo potencial")
bullets(s, [
    "¿Quién NECESITA el producto?  Negocios de alimentos cercanos a escuelas, cafeterías escolares, comedores y cafeterías",
    "¿Quién lo USARÍA?  Cafeterías escolares, fondas independientes y negocios de alimentos",
    "¿Quién PAGARÍA por él?  Dueños, gerentes y administradores de establecimientos de servicios de alimentos (el alumno es el usuario final, no quien compra)",
    ("", 0),
    "Política de precios y marketing: precios escalonados y promoción por QR en campus, pensados para tickets pequeños",
], top=1.55)
note(s, "MERCADO OBJETIVO: el PAGADOR es el dueño/gerente del negocio de alimentos; el USUARIO es el alumno de la cafetería. Los precios escalonados responden al ticket chico del campus.")

s = add_slide("¿Cuántos clientes potenciales hay? (INEGI DENUE)", "1 · Mercadeo potencial")
pic_slide("", None,
          ["img-unidad2/small_fig01_image27.png"],
          ["DENUE mayo 2026: búsqueda del sector alimentario en Lázaro Cárdenas — 180 resultados"],
          "")
bullets(s, [
    "LOCAL — Lázaro Cárdenas: 180 establecimientos del sector alimentario",
    "ESTATAL — Michoacán: 3,801 establecimientos",
    "NACIONAL — México: alrededor de 90,261 establecimientos",
], top=5.05)
note(s, "DENUE: herramienta gratuita del INEGI de consulta pública. Se buscó el sector alimentario: 180 en Lázaro Cárdenas, 3,801 en Michoacán, 90,261 en el país.")

s = add_slide("Dato duro del sector: Data México", "1 · Mercadeo potencial — subsector 722")
pic_slide("", None,
          ["img-unidad2/small_fig05_image20.png"],
          ["Data México (Secretaría de Economía): Servicios de Preparación de Alimentos y Bebidas, subsector 722"],
          "")
bullets(s, [
    "776,895 unidades económicas del subsector 722 a nivel nacional",
    "PIB del sector: $219,836 millones · población ocupada: 8.01 millones",
], top=5.05)
note(s, "DATA MÉXICO: el subsector 722 (Servicios de Preparación de Alimentos y Bebidas) tiene 776,895 unidades económicas a nivel nacional — es el tamaño total del mercado del sector.")

table_slide("Empresas identificadas y plazos de atención", "1 · Mercadeo potencial",
    ["Plazo", "Clientes", "Mercado total", "Cobertura"],
    [
        ["CORTO (6 meses)", "2", "180 (Lázaro Cárdenas)", "1.1%"],
        ["MEDIANO (1.5 años)", "10-15", "3,801 (Michoacán)", "0.26% - 0.39%"],
        ["LARGO (4 años)", "50-100", "90,261 (nacional)", "0.055% - 0.11%"],
    ],
    widths=[3.2, 2.4, 4.0, 2.3])
bullets(s, [
    "Tipos identificados en el DENUE local: cooperativas de escuelas, cafeterías escolares, cafés y snacks, bebidas y fondas independientes",
    "Corto: 2 cafeterías escolares del campus · Mediano: 10-15 en Morelia, Uruapan y Pátzcuaro · Largo: 50-100 a nivel nacional",
], top=4.7, width=11.9)
note(s, "PLAZOS: tabla del reporte. La cobertura es pequeña en porcentaje a propósito: metas alcanzables. El corto plazo va por las cafeterías del campus con más flujo.")

# ============ BLOQUE 2 ============
section("2", "Competidores", "10 competidores directos analizados + 3 indirectos — Reporte Unidad 2")

s = add_slide("Competidores directos: a quiénes estudiamos", "2 · Competidores")
bullets(s, [
    "Parrot (México) · Meniu (España) · Loyverse · Square (EE. UU. / global) · Toast (EE. UU.)",
    "Fudo (Argentina) · OlaClick (Perú) · Soft Restaurant / National Soft (México)",
    "Solver Media (España) · Poster POS",
    ("", 0),
    "Todos son software de punto de venta y/o pedidos; cada uno se analizó con el mismo esquema:",
    ("Descripción → Características → Costo → La BRECHA que deja abierta frente a nosotros", 1),
], top=1.55)
note(s, "PANORAMA: 10 competidores directos, todos con su página oficial. La clave del análisis es la última columna de cada tabla: qué NO cubren.")

table_slide("Competidores directos 1/2", "2 · Competidores — costo y brecha",
    ["Competidor", "Costo", "Brecha que deja abierta"],
    [
        ["Parrot", "$1,800-$2,800 MXN/mes + IVA (según fuente, arranque US$73)", "Para restaurantes multimarca y delivery; sin QR de entrega ni reseñas del servicio"],
        ["Meniu", "$169 MXN/mes (−26% anual)", "Pedidos entra por WhatsApp, sin pago integrado, sin pedido programado ni QR de recolección"],
        ["Loyverse", "$0/mes (add-ons $9-$25/mes)", "Sin pedidos en línea: el alumno no puede pedir desde su celular — justo nuestro núcleo"],
        ["Square", "Plan gratis / Plus US$49 / Premium US$149 + comisiones 2.6-3.3%", "Las comisiones pesan en tickets chicos; orientado a mesa, sin cola por hora ni QR"],
        ["Toast", "Starter US$0 / POS US$69/mes + hardware desde US$449", "El más completo pero el más caro; hardware propio, no pensado para México ni campus"],
    ],
    widths=[1.9, 4.0, 6.0], font=11)
note(s, "TABLA 1: los precios y las brechas salen textualmente del reporte. Punto fuerte del análisis: mencionar las dos fuentes de Parrot y la recomendación de verificar en la página.")

table_slide("Competidores directos 2/2", "2 · Competidores — costo y brecha",
    ["Competidor", "Costo", "Brecha que deja abierta"],
    [
        ["Fudo", "Inicial $280 / Avanzado $600 / PRO $750 MXN", "Carta QR solo para consultar en mesa; sin pedido anticipado con pago y recolección por QR"],
        ["OlaClick", "Gratis / Advanced $139 / Premium $399 MXN", "Pedidos vía WhatsApp; sin flujo de pago, recolección y notificación integrados"],
        ["Soft Restaurant", "LITE $754 / PRO $1,102 MXN", "Fuerte en inventarios y recetas, pero pensado para el mesero; sin pedido desde el celular"],
        ["Solver Media", "117 €/año", "TPV tradicional de salón; sin pedidos remotos y sin presencia en México"],
        ["Poster POS", "Mini US$29 / Business US$49 / Pro US$69/ mes", "Los pedidos en línea son un extra opcional; sin QR de entrega ni encuestas de servicio"],
    ],
    widths=[1.9, 4.0, 6.0], font=11)
note(s, "TABLA 2: patrón común en los 10: ningune combina pedido anticipado + pago integrado + recolección por QR para el flujo de un campus.")

s = add_slide("Evidencia: capturas de los competidores", "2 · Competidores")
pic_slide("", None,
          ["img-unidad2/small_fig09_image26.png", "img-unidad2/small_fig13b.png"],
          ["Parrot: plataforma todo-en-uno para restaurantes",
           "Square for Restaurants: POS + pedidos en línea"],
          "")
note(s, "CAPTURA 1: visitamos las páginas oficiales de cada competidor. Parrot es startup mexicana todo-en-uno; Square /^[US$/]+ es la referencia global, cobrando comisión por transacción.")

s = add_slide("Evidencia: capturas de los competidores", "2 · Competidores")
pic_slide("", None,
          ["img-unidad2/fig16_image29.png", "img-unidad2/fig19_image22.png"],
          ["OlaClick: sus 4 planes, de MXN 200 a 3,146/mes",
           "Poster POS: sistema en la nube para restaurantes"],
          "")
note(s, "CAPTURA 2: los planes de OlaClick (200-3,146 MXN/mes con descuentos anuales) y la página de Poster. Sirven para justificar en la rúbrica que se comparó la POLÍTICA DE PRECIO contra alternativas reales.")

s = add_slide("Competidores indirectos", "2 · Competidores")
table_slide("", None,
    ["Indirecto", "Qué resuelve", "Por qué es indirecto"],
    [
        ["Rappi", "Pedir comida en línea y pagar, con entrega a domicilio", "Mismo deseo de fondo del alumno, pero con repartidor, no recolección en campus"],
        ["Uber Eats", "Pedido y pago digital, con repartidor y comisión al negocio", "Atiende la comodidad, pero es para restaurantes comerciales"],
        ["DiDi Food", "Plataforma de delivery que evita la fila", "Comisiones y costos de envío que encarecen un ticket pequeño"],
    ],
    widths=[1.8, 4.9, 5.2], font=12)
bullets(s, ["En común los tres: resuelven la MISMA necesidad (comer sin hacer fila) pero con entrega a domicilio y comisiones, no con recolección dentro del campus"], top=4.6)
note(s, "INDIRECTOS: competir no es solo otras apps de cafetería — es cualquier forma distinta de resolver la misma necesidad. El diferenciador está en el modelo de recolección en campus y sin comisiones de repartidor.")

# ============ BLOQUE 3 ============
section("3", "Soluciones alternativas y/o sustitutas", "Lo que hoy usan las cafeterías sin tecnología — Reporte Unidad 2")

s = add_slide("Productos sustitutos", "3 · Soluciones alternativas y sustitutas")
table_slide("", None,
    ["Sustituto", "Qué cubre", "Debilidad"],
    [
        ["Fila y pedido en caja", "El procedimiento actual de la mayoría de las cafeterías", "Genera esperas (el diagnóstico demostró filas largas en recreo)"],
        ["Libreta o papel", "Control manual de pedidos y ventas", "Barato, pero propenso a errores y sin datos útiles para la administración"],
    ],
    widths=[2.6, 4.6, 4.7], font=12)
bullets(s, [
    "La fila también es competición: por eso las metas de captura son porcentajes bajos (1.1% corto plazo) y la promoción empieza por el QR en campus",
    ("", 0),
    "Las apps de delivery (bloque 2) funcionan como sustitutos indirectos del pedido en el punto de venta",
], top=4.2)
note(s, "SUSTITUTOS: la fila es la situación actual de las 180 cafeterías. El 'Sustituto' no es una app: es no usar tecnología. Los datos que hoy dan el papel son los que OptimalFlow digitaliza; las metas de captura bajas reflejan que se compite contra el hábito.")

# ============ BLOQUE 4 ============
section("4", "Propuesta de valor y viabilidad", "Lo que OptimalFlow hace distinto y por qué es viable — Reportes Unidad 2 y 3")

s = add_slide("Propuesta de valor", "4 · Propuesta de valor y viabilidad")
bullets(s, [
    "El denominador común de los 10 competidores: NINGUNO combina el flujo completo del campus",
    ("", 0),
    "Lo que sí hace OptimalFlow, por las brechas detectadas:",
    ("Pedido ANTICIPADO desde el celular del alumno con pago integrado", 1),
    ("Recolección por QR y pedido programado por hora de entrega", 1),
    ("Sin comisiones por transacción que pesen en un ticket pequeño (cobro directo del negocio)", 1),
    ("Notificación cuando el pedido está listo", 1),
    ("Y además:YPREcios accesibles para el negocio, no licencias de miles de pesos/mes", 1),
], top=1.55)
note(s, "PROPUESTA DE VALOR: no es 'otro POS más'. Es el flujo completo que las brechas demostraron que nadie cubre: pedido desde el celular + pago integrado + QR de recolección + notificación, a precio accesible para tickeds chicos.")

s = add_slide("Viabilidad", "4 · Propuesta de valor y viabilidad")
bullets(s, [
    " Mercado grande y comprobado: 180 establecimientos en la ciudad, 3,801 en el estado, 90,261 en el país (DENUE) — y 776,895 unidades económicas del subsector 722 (Data México)",
    ("", 0),
    "Meta alcanzable y medible: 1.1% del mercado local en 6 meses (2 clientes) → 10-15 en 1.5 años → 50-100 en 4 años",
    ("", 0),
    "Costo de entrada del cliente casi nulo frente a competitors: nuestro precio escala con el negocio",
    ("", 0),
    "Primer cliente real ya en operación (Cafetería 2 del ITLC): el proceso productivo está probado y encima la marca y el código ya en registro (bloque 5)",
], top=1.55)
note(s, "VIABILIDAD: el mercado está medido (no es una estimación a ojo) y las metas son porcentajes pequeños de ese mercado — realistas. El primer cliente ya usa el sistema, con lo que el proceso, el precio y el soporte ya se validaron.")

# ============ BLOQUE 5 ============
section("5", "Propiedad intelectual", "Protección del sistema, del código y de los datos — Reporte Unidad 3")

s = add_slide("Qué protegemos y ante quién", "5 · Propiedad intelectual")
table_slide("", None,
    ["Activo", "Institución", "Protección"],
    [
        ["El nombre: \"OptimalFlow\"", "IMPI", "Registro de marca nominativa en clase 9 (software) y clase 42 (servicios en línea), previa búsqueda en MARCia"],
        ["El código fuente y su documentación", "INDAUTOR", "Registro del programa de cómputo como obra, para acreditar la titularidad del software"],
        ["Los datos de los usuarios", "LFPDPPP (interna)", "Aviso de privacidad publicado en la app sobre cómo se usan nombre, teléfono, pedidos y pagos"],
    ],
    widths=[3.0, 2.6, 6.3], font=12)
note(s, "QUÉ Y QUIÉN: el activo principal es el sistema, así que se protege el nombre (IMPI), el código (INDAUTOR) y la información de los usuarios (aviso de privacidad LFPDPPP).")

s = add_slide("Evidencia 1 · Marca OPTIMAL-FLOW (IMPI)", "5 · Propiedad intelectual")
bullets(s, [
    "Solicitud capturada en Marca en Línea del IMPI con la cuenta PASE del equipo",
    "Marca NOMINATIVA (solo palabra): protege el nombre sin importar colores ni tipografía",
    "Significado declarado: FLUJO-ÓPTIMO (por estar en inglés); clase 9 — Terminales de punto de venta (TPV)",
    ("", 0),
    "IDENTIFICADOR DE TRÁMITE: 20260501307 · estado POR PAGAR",
    "Falta: pagar la clase 9 ($3,126.41) y firmar electrónicamente con CURP o e.firma",
], top=1.5)
note(s, "MARCA: la solicitud quedó POR PAGAR con folio 20260501307: se demostró el trámite capturado paso a paso; la presentación formal exige pago + firma electrónica. Se registró como persona física porque la SAS aún no existe; al constituirse se transmite a la sociedad.")

s = add_slide("Evidencia 1 y 2: capturas del IMPI", "5 · Propiedad intelectual")
pic_slide("", None,
          ["img-unidad3/fig07_image15.png", "img-unidad3/fig16_image35.png"],
          ["Captura del nombre OPTIMAL-FLOW (marca nominativa)",
           "Solicitud registrada: folio 20260501307 · clase 9 · POR PAGAR"],
          "")
note(s, "CAPTURAS MARCA: la izquierda es la captura del nombre; la derecha, el listado del sistema con el folio y estado.")

s = add_slide("Evidencia 2 · Diseño industrial (IMPI)", "5 · Propiedad intelectual")
pic_slide("", None,
          ["img-unidad3/fig19_image30.png"],
          ["Patente en Línea: pantalla «¿Qué quieres proteger?» — selección de Diseño Industrial"],
          "")
bullets(s, [
    "Lo que se protege: la FORMA del soporte para scanner diseñado por el equipo → diseño industrial, modalidad modelo industrial (objetos en 3D)",
    "Solicitante: David Valencia Chávez · Diseñadora agregada: Susana Mayleth Gómez Silva",
    "Divulgación previa declarada el 22 de octubre de 2026, con comprobante anexado",
], top=5.15)
note(s, "DISEÑO INDUSTRIAL: se eligió 'modelo industrial' porque es un objeto tridimensional. No es patente: no hay invención nueva, se protege la apariencia. La divulgación previa se declaró con su comprobante.")

# ============ CIERRE ============
s = prs.slides.add_slide(BLANK)
bg = s.background.fill; bg.solid(); bg.fore_color.rgb = DARK
tb = s.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.3), Inches(1.3))
r = tb.text_frame.paragraphs[0].add_run(); r.text = "Conclusiones"
r.font.size = Pt(40); r.font.bold = True; r.font.color.rgb = WHITE
sb = s.shapes.add_textbox(Inches(1.0), Inches(3.5), Inches(11.3), Inches(2.8))
for i, t in enumerate([
    "MERCADO: hay 180 clientes potenciales en la ciudad y 90,261 en el país; las metas (2 → 10-15 → 50-100) son un porcentaje pequeño y alcanzable de ese mercado.",
    "COMPETENCIA: 10 competidores directos y 3 indirectos estudiados con costo y brecha; ningune cubre el flujo completo del campus (pedido + pago + QR + notificación).",
    "SUSTITUTOS: la fila y el papel son la verdadera competencia — la propuesta de valor se construyó contra ella.",
    "VIABILIDAD: primer cliente en operación y marca + diseño industrial en trámite ante el IMPI: OptimalFlow es un negocio viable y en camino de formalizarse.",
]):
    p = sb.text_frame.paragraphs[0] if i == 0 else sb.text_frame.add_paragraph()
    r = p.add_run(); r.text = t
    r.font.size = Pt(17); r.font.color.rgb = RGBColor(0xD8, 0xE2, 0xF0)
    p.space_after = Pt(10)
note(s, "CIERRE: recorrer las 4 conclusiones — mercado medido, competencia analizada con brechas, sustitutos identificados, viabilidad demostrada con el primer cliente y la propiedad intelectual en trámite.")

s = add_slide("Referencias", None)
bullets(s, [
    "INEGI — DENUE, Directorio Estadístico Nacional de Unidades Económicas: inegi.org.mx/app/mapa/denue",
    "Data México (Secretaría de Economía) — subsector 722: economia.gob.mx/datamexico",
    "Competidores: parrotsoftware.com.mx · meniuapp.com · loyverse.com · squareup.com · pos.toasttab.com · fu.do · olaclick.app · nationalsoft.store · solvermedia.com · joinposter.com",
    "Indirectos: rappi.com.mx · ubereats.com/mx · didi-food.com",
    "IMPI — Marca en Línea y Patente en Línea: impi.gob.mx",
], top=1.6, width=11.9)
note(s, "REFERENCIAS: todas las capturas son de las páginas oficiales citadas, noviembre 2026 dentro del periodo del análisis.")

out = "presentacion-cultura-empresarial.pptx"
try:
    prs.save(out)
except PermissionError:
    out = out.replace(".pptx", "-actualizado.pptx")
    prs.save(out)
print("OK:", out, "->", len(prs.slides._sldIdLst), "diapositivas")
