/* Dioptrik · interfaz de la Fase 1 (plan maestro v7, secciones 1, 1.1 y 3)
   - Menú lateral en 4 secciones colapsables
   - Buscador universal Ctrl+K
   - Botón flotante Diop IA • Asistente y botón ? Guía de esta ventana
   - Aviso para instalar desde Safari en Mac, iPhone y iPad */
(function () {
  'use strict';

  /* ---------- Menú: secciones colapsables ---------- */
  A.dksec = function (el) {
    var k = el.dataset.v, c = {};
    try { c = JSON.parse(localStorage.getItem('nf_dksec') || '{}') || {} } catch (e) {}
    c[k] = !c[k];
    try { localStorage.setItem('nf_dksec', JSON.stringify(c)) } catch (e) {}
    render();
  };

  /* ---------- Buscador Ctrl+K ---------- */
  function norm(x) { return String(x || '').toLowerCase(); }

  function ckOpen() {
    if (!S || !S.biz) return;
    sheet('<h2>Buscar</h2><input id="ckq" placeholder="Paciente, producto o pantalla…" autocomplete="off" style="margin:8px 0">' +
      '<div id="ckr" style="max-height:60vh;overflow:auto"></div>');
    setTimeout(function () {
      var i = document.getElementById('ckq');
      if (!i) return;
      i.focus();
      i.oninput = ckRun;
      ckRun();
    }, 60);
  }

  function ckRun() {
    var q = norm((document.getElementById('ckq') || {}).value).trim();
    var r = document.getElementById('ckr');
    if (!r) return;
    var views = [['home', 'Inicio'], ['pos', 'Vender'], ['hc', 'Historia clínica'], ['inv', 'Inventario'],
      ['opt', 'Citas y laboratorio'], ['rostro', 'Asesor de rostro'], ['ia', 'Diop IA'], ['rep', 'Reportes'],
      ['ger', 'Gerencia'], ['ajustes', 'Configuración']]
      .filter(function (v) { return !q || norm(v[1]).indexOf(q) >= 0 });
    var pacs = q ? (S.contacts || []).filter(function (c) {
      return norm(c.name).indexOf(q) >= 0 || norm(c.phone).indexOf(q) >= 0 }).slice(0, 6) : [];
    var prods = q ? (S.products || []).filter(function (p) {
      return norm(p.name).indexOf(q) >= 0 || norm(p.code).indexOf(q) >= 0 }).slice(0, 6) : [];
    function row(label, sub, attrs) {
      return '<button class="ckrow" ' + attrs + '><b>' + esc(label) + '</b><span>' + esc(sub || '') + '</span></button>';
    }
    var h = '';
    if (pacs.length) h += '<div class="cks">Pacientes</div>' + pacs.map(function (c) {
      return row(c.name, c.phone || 'Paciente', 'data-ck="pac" data-v="' + esc(c.id) + '"') }).join('');
    if (prods.length) h += '<div class="cks">Productos</div>' + prods.map(function (p) {
      return row(p.name, (p.code ? 'Código ' + p.code + ' · ' : '') + 'Stock: ' + (p.track === false ? 'servicio' : p.stock),
        'data-ck="prod" data-v="' + esc(p.id) + '"') }).join('');
    if (views.length) h += '<div class="cks">Pantallas</div>' + views.map(function (v) {
      return row(v[1], '', 'data-ck="view" data-v="' + v[0] + '"') }).join('');
    if (!h) h = '<p class="sub" style="padding:10px 0">Sin resultados.</p>';
    r.innerHTML = h;
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ck]');
    if (!t) return;
    var k = t.dataset.ck, v = t.dataset.v;
    closeSheet();
    if (k === 'pac') {
      var c = (S.contacts || []).find(function (x) { return x.id === v });
      if (c) UI.hq = c.name;
      go('hc');
    } else if (k === 'prod') {
      var p = (S.products || []).find(function (x) { return x.id === v });
      if (p) UI.invq = p.name;
      go('inv');
    } else if (k === 'view') {
      A.go({ dataset: { v: v, o: '' } });
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && norm(e.key) === 'k') {
      e.preventDefault();
      ckOpen();
    }
  });

  A.ckopen = function () { ckOpen() };

  /* ---------- Botones flotantes: Diop IA y guía ---------- */
  function makeFab() {
    if (document.getElementById('diopfab')) return;
    var wrap = document.createElement('div');
    wrap.id = 'diopfabs';
    wrap.innerHTML =
      '<button id="guiab" type="button" aria-label="Guía de esta ventana">? Guía de esta ventana</button>' +
      '<button id="diopfab" type="button" aria-label="Diop IA, asistente">' +
      '<span class="dfd"></span>Diop IA • Asistente</button>';
    document.body.appendChild(wrap);
    document.getElementById('diopfab').onclick = function () { A.go({ dataset: { v: 'ia', o: '' } }) };
    document.getElementById('guiab').onclick = function () {
      var k = window.DiopWalk && DiopWalk.viewKey();
      if (k) DiopWalk.start(k); else toast('Esta ventana no tiene guía todavía.');
    };
  }

  var lastKey = null;
  function fabSync() {
    makeFab();
    var nav = document.getElementById('nav');
    var on = !!(typeof TOKEN !== 'undefined' && TOKEN && S && S.biz && !CMD && !UI.auth && nav && nav.innerHTML);
    var w = document.getElementById('diopfabs');
    if (w) w.style.display = on ? '' : 'none';
    if (!on || !window.DiopWalk) return;
    var k = DiopWalk.viewKey();
    if (k !== lastKey) {
      lastKey = k;
      if (k && !document.getElementById('ov').classList.contains('on')) DiopWalk.auto(k);
    }
  }
  setInterval(function () { try { fabSync() } catch (e) {} }, 800);

  /* ---------- Aviso para instalar desde Safari (Mac, iPhone, iPad) ---------- */
  function appleGuide() {
    var ua = navigator.userAgent || '';
    var ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var iphone = /iPhone|iPod/.test(ua);
    var mac = /Macintosh/.test(ua) && !ipad;
    var safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|EdgiOS|Android/.test(ua);
    var standalone = navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    if (!(iphone || ipad || mac) || !safari || standalone || window.Capacitor) return;
    try { if (localStorage.getItem('nf_apple_ok')) return } catch (e) {}
    var pasos = mac ? 'En la barra de menús elija <b>Archivo › Agregar al Dock</b>.'
      : 'Toque <b>Compartir</b> y luego <b>Agregar a inicio</b>.';
    var b = document.createElement('div');
    b.id = 'appleg';
    b.innerHTML = '<div><b>Instale Dioptrik en su ' + (mac ? 'Mac' : ipad ? 'iPad' : 'iPhone') + '</b>' +
      '<span>' + pasos + ' Así se abre como programa, sin la barra del navegador.</span></div>' +
      '<button type="button" aria-label="Cerrar">Entendido</button>';
    document.body.appendChild(b);
    b.querySelector('button').onclick = function () {
      try { localStorage.setItem('nf_apple_ok', '1') } catch (e) {}
      b.remove();
    };
  }
  if (document.readyState === 'complete') setTimeout(appleGuide, 2500);
  else window.addEventListener('load', function () { setTimeout(appleGuide, 2500) });
})();
