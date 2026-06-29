const Asistencia = {
  _container: null,
  _gridEl: null,
  _resumenEl: null,
  _fechaInput: null,
  _mesLabel: null,
  _btnPrev: null,
  _btnNext: null,
  _btnMarcarTodos: null,
  _btnLimpiar: null,
  _onChange: null,
  _fechaActual: null,

  init(options = {}) {
    this._onChange = options.onChange || (() => {});
    this._container = document.getElementById('asistencia-view');
    this._gridEl = document.getElementById('asistencia-grid');
    this._resumenEl = document.getElementById('asistencia-resumen');
    this._fechaInput = document.getElementById('asistencia-fecha');
    this._btnMarcarTodos = document.getElementById('btn-marcar-todos');
    this._btnLimpiar = document.getElementById('btn-limpiar-dia');

    this._fechaActual = Utils.getTodayISO();
    this._fechaInput.value = this._fechaActual;

    this._fechaInput.addEventListener('change', () => {
      this._fechaActual = this._fechaInput.value || Utils.getTodayISO();
      this.render();
    });

    this._btnMarcarTodos.addEventListener('click', () => this._marcarTodos('presente'));
    this._btnLimpiar.addEventListener('click', () => this._marcarTodos(null));

    this.render();
  },

  render() {
    const empleados = Store.getCollection('empleados');
    if (empleados.length === 0) {
      this._gridEl.innerHTML = `<div class="empty-state">
        <div class="empty-state__icon">👥</div>
        <div class="empty-state__text">Registra empleados primero</div>
      </div>`;
      this._resumenEl.innerHTML = '';
      return;
    }

    const existentes = Store.getCollection('asistencias')
      .filter((a) => a.fecha === this._fechaActual);
    const existentesMap = Object.fromEntries(existentes.map((a) => [a.idEmpleado, a]));

    this._gridEl.innerHTML = empleados.map((emp) => {
      const reg = existentesMap[emp.id];
      const estadoActual = reg ? reg.estado : '';
      return `
        <div class="asistencia-card" data-empleado-id="${emp.id}">
          <div class="asistencia-card__info">
            <div class="asistencia-card__name">${Utils.escapeHtml(emp.nombre)}</div>
            <div class="asistencia-card__dept">${Utils.escapeHtml(emp.departamento || '')}</div>
          </div>
          <div class="asistencia-estados">
            ${Models.ESTADOS.map((est) => `
              <button class="asistencia-estado-btn asistencia-estado-btn--${est.id} ${estadoActual === est.id ? 'asistencia-estado-btn--active' : ''}"
                data-estado="${est.id}"
                title="${Utils.escapeHtml(est.nombre)}">${est.nombre.charAt(0).toUpperCase()}</button>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    this._gridEl.querySelectorAll('.asistencia-estado-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.asistencia-card');
        const idEmpleado = card.dataset.empleadoId;
        const estado = btn.dataset.estado;
        this._setEstado(idEmpleado, estado);
      });
    });

    this._renderResumen(existentes);
  },

  _setEstado(idEmpleado, estado) {
    const asistencias = Store.getCollection('asistencias');
    const existente = asistencias.find(
      (a) => a.idEmpleado === idEmpleado && a.fecha === this._fechaActual
    );

    if (existente) {
      if (estado === existente.estado) {
        Store.removeFromCollection('asistencias', existente.id);
      } else {
        Store.updateInCollection('asistencias', existente.id, { estado });
      }
    } else if (estado) {
      Store.addToCollection('asistencias', Models.crearAsistencia(idEmpleado, this._fechaActual, estado));
    }

    this.render();
    this._onChange();
  },

  _marcarTodos(estado) {
    const empleados = Store.getCollection('empleados');
    if (empleados.length === 0) return;

    if (estado === null && !confirm('¿Limpiar todos los registros de este día?')) return;

    empleados.forEach((emp) => {
      const asistencias = Store.getCollection('asistencias');
      const existente = asistencias.find(
        (a) => a.idEmpleado === emp.id && a.fecha === this._fechaActual
      );
      if (existente) {
        if (estado === null) {
          Store.removeFromCollection('asistencias', existente.id);
        } else if (estado !== existente.estado) {
          Store.updateInCollection('asistencias', existente.id, { estado });
        }
      } else if (estado) {
        Store.addToCollection('asistencias', Models.crearAsistencia(emp.id, this._fechaActual, estado));
      }
    });

    this.render();
    this._onChange();
  },

  _renderResumen(asistencias) {
    const total = asistencias.length;
    const counts = {};
    Models.ESTADOS.forEach((e) => { counts[e.id] = 0; });
    asistencias.forEach((a) => { if (counts[a.estado] !== undefined) counts[a.estado]++; });

    const itemsHtml = Models.ESTADOS.map((e) => `
      <div class="asistencia-resumen__item">
        <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${e.color}"></span>
        ${Utils.escapeHtml(e.nombre)}: ${counts[e.id]}
      </div>
    `).join('');

    this._resumenEl.innerHTML = `
      <h3 style="font-size:var(--font-size-sm);font-weight:600;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:var(--space-sm)">
        Resumen del día · ${Utils.formatDateShort(this._fechaActual)}
      </h3>
      <div class="asistencia-resumen__items">
        <div class="asistencia-resumen__item" style="font-weight:700">Total: ${total}</div>
        ${itemsHtml}
      </div>
    `;
  },
};
