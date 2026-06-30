const Dashboard = {
  _mesActual: null,
  _monthLabel: null,
  _btnPrev: null,
  _btnNext: null,
  _filtroDepto: null,
  _summaryEl: null,
  _rankingBody: null,
  _onChange: null,

  init(options = {}) {
    this._onChange = options.onChange || (() => {});
    this._mesActual = Utils.getCurrentMonth();
    this._monthLabel = document.getElementById('month-label');
    this._btnPrev = document.getElementById('month-prev');
    this._btnNext = document.getElementById('month-next');
    this._filtroDepto = document.getElementById('filtro-departamento');
    this._summaryEl = document.getElementById('dashboard-summary');
    this._rankingBody = document.getElementById('ranking-body');

    this._btnPrev.addEventListener('click', () => {
      this._mesActual = Utils.navigateMonth(this._mesActual, -1);
      this.render();
    });
    this._btnNext.addEventListener('click', () => {
      this._mesActual = Utils.navigateMonth(this._mesActual, 1);
      this.render();
    });
    this._filtroDepto.addEventListener('change', () => this.render());

    this.render();
  },

  render() {
    this._monthLabel.textContent = Utils.getMonthName(this._mesActual);
    this._actualizarFiltroDepto();
    this._renderSummary();
    this._renderRanking();
  },

  _actualizarFiltroDepto() {
    const deptos = [...new Set(Store.getCollection('empleados').map((e) => e.departamento).filter(Boolean))];
    const actual = this._filtroDepto.value;
    this._filtroDepto.innerHTML = `<option value="">Todos los departamentos</option>
      ${deptos.map((d) => `<option value="${Utils.escapeHtml(d)}">${Utils.escapeHtml(d)}</option>`).join('')}`;
    this._filtroDepto.value = deptos.includes(actual) ? actual : '';
  },

  _renderSummary() {
    const empleados = this._getEmpleadosFiltrados();

    let sumaIndices = 0;
    let excelentes = 0;
    let totalRegistros = 0;
    let totalPresentes = 0;

    empleados.forEach((e) => {
      const res = Models.calcularIndiceEmpleado(e.id, this._mesActual);
      sumaIndices += res.indice;
      if (res.indice >= 90) excelentes++;
      totalRegistros += res.registros;
      totalPresentes += res.desglose['presente'] || 0;
    });

    const promedioIndice = empleados.length > 0 ? Math.round(sumaIndices / empleados.length) : 0;
    const porcAsistencia = totalRegistros > 0
      ? Math.round((totalPresentes / totalRegistros) * 100)
      : 0;

    this._summaryEl.innerHTML = `
      <div class="card"><div class="card__label">Total Empleados</div><div class="card__value">${empleados.length}</div></div>
      <div class="card"><div class="card__label">% Asistencia General</div><div class="card__value">${porcAsistencia}%</div></div>
      <div class="card"><div class="card__label">Índice Promedio</div><div class="card__value">${promedioIndice}</div></div>
      <div class="card"><div class="card__label">Excelentes (≥90)</div><div class="card__value">${excelentes}</div></div>
    `;
  },

  _renderRanking() {
    const empleados = this._getEmpleadosFiltrados();
    const ranking = empleados.map((e) => {
      const res = Models.calcularIndiceEmpleado(e.id, this._mesActual);
      return { ...e, ...res, rango: Models.getRangoIndice(res.indice) };
    }).sort((a, b) => b.indice - a.indice);

    if (ranking.length === 0) {
      this._rankingBody.innerHTML = `<tr><td colspan="6" class="empty-state"><div class="empty-state__text">Sin datos para este mes</div></td></tr>`;
      return;
    }

    this._rankingBody.innerHTML = ranking.map((r, i) => {
      const rango = r.rango;
      return `<tr>
        <td style="font-weight:700;color:var(--color-text-secondary)">${i + 1}</td>
        <td><strong>${Utils.escapeHtml(r.nombre)}</strong></td>
        <td>${Utils.escapeHtml(r.departamento || '—')}</td>
        <td>${r.registros}</td>
        <td>
          <div class="index-bar-wrap">
            <div class="index-bar">
              <div class="index-bar__fill index-bar__fill--${rango.cls}" style="width:${r.indice}%"></div>
            </div>
            <span class="index-value index-value--${rango.cls}">${r.indice}</span>
          </div>
        </td>
        <td style="font-weight:600;color:var(--color-${rango.cls === 'excellent' ? 'success' : rango.cls === 'good' ? 'primary' : rango.cls === 'regular' ? '#f39c12' : 'danger'})">${rango.label}</td>
      </tr>`;
    }).join('');
  },

  _getEmpleadosFiltrados() {
    const empleados = Store.getCollection('empleados');
    const depto = this._filtroDepto.value;
    if (!depto) return empleados;
    return empleados.filter((e) => e.departamento === depto);
  },
};
