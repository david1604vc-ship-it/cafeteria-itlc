# -*- coding: utf-8 -*-
"""Diagrama de arquitectura/flujo de Cafetería 2 ITLC → diagrama-aplicacion.png"""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

BROWN = "#5d3a1a"
COFFEE = "#8b5a2b"
ORANGE = "#e87a1e"
CREAM = "#faf3e4"
DARK = "#26180c"
GREEN = "#2e7d32"
BLUE = "#1e5aa8"

fig, ax = plt.subplots(figsize=(14, 8.4))
ax.set_xlim(0, 14)
ax.set_ylim(0, 8.4)
ax.axis("off")
fig.patch.set_facecolor(CREAM)

def box(x, y, w, h, title, lines, fc, ec, tc=None, tc_size=11, title_color=None):
    b = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.08,rounding_size=0.15",
                       fc=fc, ec=ec, lw=2, zorder=2)
    ax.add_patch(b)
    ax.text(x + w/2, y + h - 0.38, title, ha="center", va="top",
            fontsize=13, fontweight="bold", color=title_color or ec, zorder=3)
    ax.text(x + w/2, y + h - 0.85, "\n".join(lines), ha="center", va="top",
            fontsize=tc_size, color=tc or DARK, zorder=3, linespacing=1.4)

def arrow(x1, y1, x2, y2, label, color=COFFEE, style="-|>", ls="solid", lx=None, ly=None):
    a = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style, mutation_scale=20,
                        lw=2.2, color=color, linestyle=ls, zorder=4,
                        connectionstyle="arc3,rad=0.0")
    ax.add_patch(a)
    if label:
        ax.text(lx if lx is not None else (x1+x2)/2,
                ly if ly is not None else (y1+y2)/2 + 0.18,
                label, ha="center", fontsize=9.5, color=color, fontweight="bold",
                bbox=dict(fc="white", ec="none", alpha=0.85, pad=1.5), zorder=5)

# Título
ax.text(0.4, 8.0, "Cafetería 2 ITLC — ¿Cómo funciona la aplicación?",
        fontsize=19, fontweight="bold", color=DARK)
ax.text(0.4, 7.55, "Flujo de una petición: del celular del alumno a la base de datos y de regreso al ticket",
        fontsize=11.5, color=COFFEE)

# ---- CLIENTES (columna izquierda)
box(0.4, 4.9, 2.9, 1.9, "CLIENTE",
    ["(alumno / docente)", "Celular o computadora", "App web React", "En cafeteria-2.com"], "#ffffff", BLUE)
box(0.4, 2.4, 2.9, 1.7, "ADMINISTRADOR",
    ["Panel de admin", "Estadísticas", "Gestión de productos"], "#ffffff", GREEN)

# ---- FRONTEND
box(4.1, 3.6, 2.9, 3.2, "FRONTEND (SPA)",
    ["React + Vite", "React Router", "Pantallas: Login,", "Menú, Carrito,", "Pago, Ticket,", "Panel admin", "Valida datos antes", "de enviar"], "#fff8ec", ORANGE)

# ---- BACKEND
box(7.8, 3.6, 2.9, 3.2, "BACKEND (API REST)",
    ["Node.js 22 + Express", "Login con JWT", "Protege rutas por rol", "Lógica de pedidos", "y pagos", "Genera folio único", "Recuperación de", "contraseña (Twilio)"], "#fff8ec", ORANGE)

# ---- BASE DE DATOS
box(11.2, 3.6, 2.5, 3.2, "BASE DE DATOS",
    ["MariaDB 10.6", "9 tablas (InnoDB)", "usuarios · roles", "productos · pedidos", "pedido_detalle · pagos", "Solo localhost,", "nunca a internet"], "#eef3fb", BLUE)

# ---- SERVIDOR contenedor
srv = FancyBboxPatch((3.9, 3.35), 10.0, 3.7, boxstyle="round,pad=0.1,rounding_size=0.2",
                     fc="none", ec=COFFEE, lw=2, linestyle=(0, (5, 4)), zorder=1)
ax.add_patch(srv)
ax.text(13.6, 6.95, "SERVIDOR E-nova (e-Pro)", ha="right", fontsize=10.5,
        fontweight="bold", color=COFFEE)

# ---- Flechas cliente/admin -> frontend
arrow(3.35, 5.85, 4.05, 6.0, "login / pedir", BLUE)
arrow(3.35, 3.25, 4.05, 4.1, "panel", GREEN, lx=3.62, ly=3.35)

# Frontend -> Backend (HTTPS /api)
arrow(7.05, 5.2, 7.75, 5.2, None)
ax.text(7.4, 5.55, "HTTPS", ha="center", fontsize=9.5, fontweight="bold", color=COFFEE)
ax.text(7.4, 4.95, "/api/...", ha="center", fontsize=9, color=COFFEE)
# Vuelta
arrow(7.75, 4.45, 7.05, 4.45, "JSON (respuesta)", COFFEE, ls=(0, (4, 3)), ly=4.1)

# Backend -> BD (localhost SQL)
arrow(10.75, 5.2, 11.15, 5.2, None)
ax.text(10.95, 5.6, "SQL", ha="center", fontsize=9.5, fontweight="bold", color=BAWN if False else COFFEE)
ax.text(10.95, 4.9, "mysql2", ha="center", fontsize=9, color=COFFEE)
arrow(11.15, 4.4, 10.75, 4.4, None, COFFEE, ls=(0, (4, 3)))

# ---- Flujo inferior: los 6 pasos del pedido
steps = [("1", "Inicia sesión", "teléfono + bcrypt"), ("2", "Elige del menú", "39 productos"),
         ("3", "Arma su carrito", "y escribe nota"), ("4", "Paga y confirma", "INSERT con folio"),
         ("5", "Ticket impreso", "o digital (ESC/POS)"), ("6", "Panel admin", "ve la venta al instante")]
x0, y0, bw, bh, gap = 0.4, 0.7, 1.95, 1.5, 0.21
for i, (n, t, d) in enumerate(steps):
    x = x0 + i * (bw + gap)
    fc = "#fdf1e3" if i < 5 else "#e8f4e8"
    ec = ORANGE if i < 5 else GREEN
    box(x, y0, bw, bh, "", [], fc, ec)
    ax.text(x + bw/2, y0 + bh - 0.32, n, ha="center", fontsize=15, fontweight="bold", color=ec)
    ax.text(x + bw/2, y0 + bh - 0.72, t, ha="center", fontsize=10, fontweight="bold", color=DARK)
    ax.text(x + bw/2, y0 + 0.38, d, ha="center", fontsize=8.5, color="#6b5f52")
    if i < len(steps) - 1:
        arrow(x + bw + 0.01, y0 + bh/2, x + bw + gap - 0.01, y0 + bh/2, None, COFFEE)

fig.savefig("diagrama-aplicacion.png", dpi=160, bbox_inches="tight", facecolor=CREAM)
print("OK diagrama-aplicacion.png")
