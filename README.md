# Plan — Rendimiento & Asistencia

App SPA para registro de asistencia diaria de empleados con cálculo automático de índice de rendimiento mensual (0–100). Sin dependencias externas. Datos en localStorage.

## Estructura

```
RendimientoAsistencia/
  index.html
  plan.md
  css/
    reset.css       — Normalización de estilos
    variables.css   — Variables CSS (colores, espaciado, fuentes)
    layout.css      — Layout (header, tabs, vistas, tabla, grid asistencia)
    components.css  — Componentes (botones, cards, formularios, modal, barras)
    responsive.css  — Media queries + dark mode
  js/
    utils.js        — UUID, fechas, utilidades
    store.js        — Capa localStorage
    models.js       — Fábricas, estados con pesos, fórmula índice
    empleados.js    — CRUD empleados
    asistencia.js   — Registro diario de asistencia
    dashboard.js    — Ranking mensual con filtros
    app.js          — Orquestación
```

## Modelo de Datos

**Empleado**: id, documento, nombre, departamento, fechaCreacion
**Asistencia**: id, idEmpleado, fecha (YYYY-MM-DD), estado, observaciones, fechaCreacion

Estados: Presente (1.0), Permiso (0.85), Justificado (0.7), Tarde (0.5), Ausente (0.0)

## Fórmula Índice Mensual

Índice = (Suma pesos / Total registros del mes) × 100

Rangos: ≥90 Excelente (verde), ≥70 Bueno (azul), ≥50 Regular (amarillo), <50 Crítico (rojo)

## Funcionalidades

- HU01: CRUD empleados (modal)
- HU02: Registro asistencia diaria por empleado (togle de 5 estados con colores)
- HU03: Dashboard con ranking mensual de rendimiento
- HU04: % asistencia general del mes
- HU05: Filtro ranking por departamento
- HU06: Navegación entre meses (◀ ▶)
- HU07: Editar registros de asistencia individuales (toggle)
- HU08: Persistencia localStorage
- HU09: Responsive + dark mode automático

## Vistas

### Dashboard
- Selector mes ◀ ▶
- 4 cards resumen (total empleados, % asistencia, índice promedio, excelentes)
- Tabla ranking con barra de progreso + color por rango
- Filtro departamento

### Asistencia
- Selector fecha
- Botones: marcar todos Presente / limpiar día
- Grid de empleados con botones de estado
- Resumen del día debajo
