/* Dioptrik · DiopWalkthroughManager (Fase 1, Sección 4 del plan maestro v7)
   Guías ventana por ventana con Driver.js: 4 pasos por módulo.
   Se cargan Driver.js y su hoja de estilo desde vendor/driver/ (funciona sin conexión en la app Android).
   Cuando un elemento no existe en la pantalla, el paso se muestra centrado. */
(function () {
  'use strict';

  var MOD = {
    inicio: { t: 'Inicio', s: [
      { sel: ['#dhsrch', '.dh-hero'], t: 'Buscador Ctrl+K', d: 'Encuentre pacientes, productos o pantallas al instante. Use Ctrl + K en la computadora.' },
      { sel: ['.dh-act'], t: 'Botones rápidos', d: 'Venta, paciente u orden de taller en un clic.' },
      { sel: ['.dh-kpi'], t: 'Indicadores y alertas', d: 'Controle las ventas de hoy, las citas y los lentes listos para entregar.' },
      { sel: ['#diopfab'], t: 'Diop IA', d: 'Pregunte sobre su negocio o use comandos de voz desde el botón Diop IA.' }
    ] },
    vender: { t: 'Vender', s: [
      { sel: ['.dpbox', '#app'], t: 'Receta', d: 'Traiga la graduación vigente del paciente sin volver a escribirla.' },
      { sel: ['.dpgrid', '#app'], t: 'Catálogo y filtros', d: 'Agregue aros, antirreflejo, Blue Protect y descuentos.' },
      { sel: ['#app'], t: 'Simulador de espesor', d: 'Muestre el grosor del lente según el índice elegido.' },
      { sel: ['#app'], t: 'Cobro', d: 'Registre efectivo, tarjeta, transferencia o crédito, y la factura FEL cuando aplique.' }
    ] },
    historia: { t: 'Historia clínica', s: [
      { sel: ['#app'], t: 'Dictado', d: 'Dicte la consulta y la IA ayuda a redactar la nota.' },
      { sel: ['#app'], t: 'Equipos', d: 'Importe datos del autorrefractómetro o del lensómetro.' },
      { sel: ['#app'], t: 'Tabla OD / OI', d: 'Ingrese esfera, cilindro, eje, adición y distancia pupilar.' },
      { sel: ['#app'], t: 'Pase directo', d: 'Envíe la receta al POS o al laboratorio.' }
    ] },
    rostro: { t: 'Asesor de rostro', s: [
      { sel: ['#app'], t: 'Recorte clínico', d: 'La silueta se recorta y se coloca sobre un fondo limpio. El rostro no se modifica.' },
      { sel: ['#app'], t: 'Calibración por iris', d: 'Mide la distancia pupilar, el puente y la altura pupilar en milímetros.' },
      { sel: ['#app'], t: 'Forma del rostro', d: 'Detecta la forma del rostro y el calibre de aro recomendado.' },
      { sel: ['#app'], t: 'Probador', d: 'Sugiere aros del inventario y guarda el resultado en el expediente.' }
    ] },
    laboratorio: { t: 'Laboratorio', s: [
      { sel: ['#app'], t: 'Orden de tallado', d: 'La orden llega con la receta, el aro y el biselado.' },
      { sel: ['#app'], t: 'Enlace con el taller', d: 'Comparta un portal seguro con el laboratorio.' },
      { sel: ['#app'], t: 'Seguimiento', d: 'Vea la etapa: tallado, biselado, control o listo.' },
      { sel: ['#app'], t: 'Aviso al paciente', d: 'Al marcar la orden como lista, puede avisar al paciente por WhatsApp.' }
    ] },
    inventario: { t: 'Inventario', s: [
      { sel: ['#app'], t: 'Digitalizar notas', d: 'Fotografíe notas manuscritas o libros para pasarlos al sistema.' },
      { sel: ['#app'], t: 'Importar Excel', d: 'Suba una hoja y el sistema ordena las columnas.' },
      { sel: ['#app'], t: 'Rotación', d: 'Detecte aros con más de 60 días sin movimiento.' },
      { sel: ['#app'], t: 'Etiquetas', d: 'Imprima viñetas con código QR o de barras para la vitrina.' }
    ] },
    citas: { t: 'Citas y portal', s: [
      { sel: ['#app'], t: 'Agenda', d: 'Vea los horarios por sucursal y los recordatorios automáticos.' },
      { sel: ['#app'], t: 'Triaje en sala', d: 'El paciente llena sus síntomas desde su celular al llegar.' },
      { sel: ['#app'], t: 'Pasaporte QR', d: 'Carnet digital con la receta vigente y el control anual.' },
      { sel: ['#app'], t: 'Diop en su sitio', d: 'Diop atiende visitantes y agenda citas en su página web.' }
    ] },
    gerencia: { t: 'Gerencia y reportes', s: [
      { sel: ['#app'], t: 'Multi-sucursal', d: 'Compare las tiendas en tiempo real desde la computadora o el celular.' },
      { sel: ['#app'], t: 'Conciliación', d: 'Cruce las ventas contra transferencias y tarjetas.' },
      { sel: ['#app'], t: 'Bitácora', d: 'Cada cambio importante queda registrado.' },
      { sel: ['#app'], t: 'Exportar', d: 'Descargue los reportes contables.' }
    ] }
  };

  /* Cada ventana de la app se asigna a un módulo. Las que no tienen guía propia usan la guía general. */
  var VISTA = {
    home: 'inicio',
    pos: 'vender', mesas: 'vender', pedidos: 'vender', cotiz: 'vender', rx: 'vender',
    hc: 'historia', hcform: 'historia',
    rostro: 'rostro',
    inv: 'inventario', invg: 'inventario', cat: 'inventario', catl: 'inventario', micas: 'inventario', proveedor: 'inventario', mon: 'inventario',
    rep: 'gerencia', ger: 'gerencia', vdia: 'gerencia', mov: 'gerencia', trf: 'gerencia', caja: 'gerencia',
    portal: 'citas', vitrina: 'citas', wa: 'citas', wauto: 'citas', cuentas: 'citas', cuenta: 'citas', cita: 'citas',
    ia: 'ia'
  };

  function viewKey() {
    var v = (typeof UI !== 'undefined') && UI.view;
    if (!v) return 'generico';
    if (v === 'opt') return UI.otab === 'lab' ? 'laboratorio' : 'citas';
    return VISTA[v] || 'generico';
  }

  function tituloActual() {
    var h = document.querySelector('#app h1, .top h1, h1, .mh h2, .mtb h2');
    var t = h ? (h.innerText || '').replace(/\s+/g, ' ').trim() : '';
    return t || 'esta pantalla';
  }

  function pick(list) {
    for (var i = 0; i < list.length; i++) {
      var el = document.querySelector(list[i]);
      if (el && el.offsetParent !== null) return el;
    }
    return undefined;
  }

  function loadDriver(cb) {
    if (window.driver && window.driver.js && window.driver.js.driver) return cb();
    var head = document.head;
    if (!document.getElementById('dwk-css')) {
      var l = document.createElement('link');
      l.id = 'dwk-css'; l.rel = 'stylesheet'; l.href = 'vendor/driver/driver.css';
      head.appendChild(l);
    }
    var s = document.createElement('script');
    s.src = 'vendor/driver/driver.js.iife.js';
    s.onload = cb;
    s.onerror = function () { if (window.toast) toast('No se pudo cargar la guía. Revise su conexión.'); };
    head.appendChild(s);
  }

  function markSeen(k) { try { localStorage.setItem('nf_gv_' + k, '1'); } catch (e) {} }
  function seen(k) { try { return !!localStorage.getItem('nf_gv_' + k); } catch (e) { return true; } }

  /* Guía general para ventanas sin guía propia */
  MOD.generico = { t: 'Esta ventana', s: [
    { sel: ['#app'], t: 'Dónde está', d: 'Está en: {titulo}. Lea el nombre de arriba para saber en qué módulo trabaja.' },
    { sel: ['#app'], t: 'Botones principales', d: 'Los botones azules y rojos son las acciones principales: guardar, agregar o cobrar.' },
    { sel: ['#app'], t: 'Buscar y filtrar', d: 'Use la caja de búsqueda y los filtros para encontrar lo que necesita rápido.' },
    { sel: ['#iab'], t: '¿Necesita más ayuda?', d: 'Toque el botón Diop para preguntar cómo hacer algo en el sistema.' }
  ] };

  function start(k) {
    if (!k) k = 'generico';
    if (!MOD[k]) return false;
    loadDriver(function () {
      var m = MOD[k];
      var titulo = tituloActual();
      var d = window.driver.js.driver({
        showProgress: true,
        allowClose: true,
        nextBtnText: 'Siguiente',
        prevBtnText: 'Atrás',
        doneBtnText: 'Listo',
        progressText: '{{current}} de {{total}}',
        steps: m.s.map(function (s) {
          return {
            element: pick(s.sel),
            popover: { title: s.t, description: s.d.replace('{titulo}', titulo), side: 'bottom', align: 'center', popoverClass: 'dwk' }
          };
        })
      });
      d.drive();
    });
    markSeen(k);
    return true;
  }

  /* Primera vez que se abre cada ventana: lanza la guía sola */
  function auto(k) {
    if (!k || k === 'generico' || seen(k)) return;
    markSeen(k);
    setTimeout(function () { start(k) }, 1200);
  }

  window.DiopWalk = { start: start, auto: auto, viewKey: viewKey };
})();
