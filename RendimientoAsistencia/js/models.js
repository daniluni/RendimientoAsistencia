const Models = {
  ESTADOS: [
    { id: 'presente', nombre: 'Presente', peso: 1.0, color: '#27ae60' },
    { id: 'permiso', nombre: 'Permiso', peso: 0.85, color: '#8e44ad' },
    { id: 'justificado', nombre: 'Justificado', peso: 0.7, color: '#2980b9' },
    { id: 'tarde', nombre: 'Tarde', peso: 0.5, color: '#d35400' },
    { id: 'ausente', nombre: 'Ausente', peso: 0.0, color: '#e74c3c' },
  ],

  ESTADO_MAP: null,

  _ensureMap() {
    if (!this.ESTADO_MAP) {
      this.ESTADO_MAP = Object.fromEntries(this.ESTADOS.map((e) => [e.id, e]));
    }
    return this.ESTADO_MAP;
  },

  PRESET_EMPLEADOS: [
    { documento: '11.111.111-1', nombre: 'Sofía Muñoz', departamento: 'Ventas' },
    { documento: '22.222.222-2', nombre: 'Benjamín Soto', departamento: 'TI' },
    { documento: '33.333.333-3', nombre: 'Valentina Rojas', departamento: 'RRHH' },
    { documento: '44.444.444-4', nombre: 'Mateo González', departamento: 'Operaciones' },
    { documento: '55.555.555-5', nombre: 'Isabella Pérez', departamento: 'TI' },
    { documento: '66.666.666-6', nombre: 'Sebastián López', departamento: 'Ventas' },
  ],

  initDefaults() {
    if (!Store.get('empleados')) {
      Store.set('empleados', this.PRESET_EMPLEADOS.map((p) => this.crearEmpleado(p)));
    }
    if (!Store.get('asistencias')) Store.set('asistencias', []);
  },

  crearEmpleado(data) {
    return {
      id: Utils.uuid(),
      documento: (data.documento || '').trim(),
      nombre: data.nombre.trim(),
      departamento: (data.departamento || '').trim(),
      fechaCreacion: Utils.getNowISO(),
    };
  },

  crearAsistencia(empleadoId, fecha, estado, observaciones) {
    return {
      id: Utils.uuid(),
      idEmpleado: empleadoId,
      fecha,
      estado,
      observaciones: (observaciones || '').trim(),
      fechaCreacion: Utils.getNowISO(),
    };
  },

  calcularIndiceEmpleado(idEmpleado, mes) {
    const map = this._ensureMap();
    const asistencias = Store.getCollection('asistencias')
      .filter((a) => a.idEmpleado === idEmpleado && a.fecha.startsWith(mes));

    if (asistencias.length === 0) return { indice: 0, total: 0, registros: 0, desglose: {} };

    const desglose = {};
    let sumaPesos = 0;

    asistencias.forEach((a) => {
      const info = map[a.estado] || { peso: 0, nombre: a.estado };
      sumaPesos += info.peso;
      desglose[a.estado] = (desglose[a.estado] || 0) + 1;
    });

    const indice = Math.round((sumaPesos / asistencias.length) * 100);

    return { indice, total: sumaPesos, registros: asistencias.length, desglose };
  },

  getRangoIndice(indice) {
    if (indice >= 90) return { label: 'Excelente', cls: 'excellent' };
    if (indice >= 70) return { label: 'Bueno', cls: 'good' };
    if (indice >= 50) return { label: 'Regular', cls: 'regular' };
    return { label: 'Crítico', cls: 'critical' };
  },
};
