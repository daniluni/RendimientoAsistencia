(function () {
  Models.initDefaults();

  const tabs = document.querySelectorAll('.app-tab');
  const views = document.querySelectorAll('.app-view');

  function switchTab(tabId) {
    tabs.forEach((t) => t.classList.toggle('app-tab--active', t.dataset.tab === tabId));
    views.forEach((v) => v.classList.toggle('app-view--active', v.id === tabId + '-view'));
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  document.getElementById('btn-header-empleados').addEventListener('click', () => {
    Empleados.openCreate();
  });

  Dashboard.init({ onChange() {} });
  Asistencia.init({ onChange() { Dashboard.render(); } });
  Empleados.init({ onChange() { Dashboard.render(); Asistencia.render(); } });

  switchTab('dashboard');
})();
