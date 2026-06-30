const Empleados = {
  _container: null,
  _listEl: null,
  _modalOverlay: null,
  _modalTitle: null,
  _form: null,
  _editId: null,
  _onChange: null,

  init(options = {}) {
    this._onChange = options.onChange || (() => {});
    this._container = document.getElementById('empleados-container');
    this._listEl = document.getElementById('empleados-list');
    this._modalOverlay = document.getElementById('empleado-modal');
    this._modalTitle = document.getElementById('empleado-modal-title');
    this._form = document.getElementById('empleado-form');
    this._editId = null;

    document.getElementById('btn-nuevo-empleado').addEventListener('click', () => this.openCreate());
    this._form.addEventListener('submit', (e) => this._handleSubmit(e));
    document.getElementById('btn-cancelar-empleado').addEventListener('click', () => this._closeForm());
    document.getElementById('btn-cancelar-empleado2').addEventListener('click', () => this._closeForm());
    this._modalOverlay.addEventListener('click', (e) => {
      if (e.target === this._modalOverlay) this._closeForm();
    });

    this.render();
  },

  openCreate() { this._openForm(); },

  render() {
    const empleados = Store.getCollection('empleados');
    if (empleados.length === 0) {
      this._listEl.innerHTML = `<div class="empty-state">
        <div class="empty-state__icon">📋</div>
        <div class="empty-state__text">No hay empleados registrados</div>
      </div>`;
      return;
    }

    this._listEl.innerHTML = empleados.map((emp) => `
      <div class="config-item">
        <div class="config-item__info">
          <div class="config-item__name">${Utils.escapeHtml(emp.nombre)}</div>
          <div class="config-item__meta">${Utils.escapeHtml(emp.documento || 'Sin documento')} · ${Utils.escapeHtml(emp.departamento || 'Sin departamento')}</div>
        </div>
        <div class="config-item__actions">
          <button class="btn btn--secondary btn--sm" data-action="edit" data-id="${emp.id}">✏️</button>
          <button class="btn btn--danger btn--sm" data-action="delete" data-id="${emp.id}">🗑️</button>
        </div>
      </div>
    `).join('');

    this._listEl.querySelectorAll('[data-action="edit"]').forEach((btn) => {
      btn.addEventListener('click', () => this._openForm(btn.dataset.id));
    });
    this._listEl.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', () => this._deleteEmpleado(btn.dataset.id));
    });
  },

  _openForm(id) {
    this._editId = id || null;
    this._modalTitle.textContent = id ? 'Editar Empleado' : 'Nuevo Empleado';
    this._form.reset();
    document.getElementById('empleado-id').value = '';

    if (id) {
      const emp = Store.getById('empleados', id);
      if (emp) {
        document.getElementById('empleado-id').value = emp.id;
        document.getElementById('emp-documento').value = emp.documento || '';
        document.getElementById('emp-nombre').value = emp.nombre || '';
        document.getElementById('emp-departamento').value = emp.departamento || '';
      }
    }

    this._modalOverlay.classList.add('modal-overlay--open');
    document.getElementById('emp-nombre').focus();
  },

  _closeForm() {
    this._modalOverlay.classList.remove('modal-overlay--open');
    this._editId = null;
  },

  _handleSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('empleado-id').value;
    const data = {
      documento: document.getElementById('emp-documento').value.trim(),
      nombre: document.getElementById('emp-nombre').value.trim(),
      departamento: document.getElementById('emp-departamento').value.trim(),
    };

    if (!data.nombre) { alert('El nombre es obligatorio'); return; }

    if (id) {
      Store.updateInCollection('empleados', id, data);
    } else {
      Store.addToCollection('empleados', Models.crearEmpleado(data));
    }

    this._closeForm();
    this.render();
    this._onChange();
  },

  _deleteEmpleado(id) {
    if (!confirm('¿Eliminar este empleado? También se eliminarán sus registros de asistencia.')) return;
    Store.removeFromCollection('empleados', id);
    const asistencias = Store.getCollection('asistencias').filter((a) => a.idEmpleado !== id);
    Store.set('asistencias', asistencias);
    this.render();
    this._onChange();
  },
};
