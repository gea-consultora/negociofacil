const { app, BrowserWindow, net, shell, session, ipcMain, Menu } = require('electron');
const fs = require('fs');
const path = require('path');
const { puedeUsar } = require('./limite');

const SITIO = 'https://dioptrikgt.com';
const REVISAR_CADA = 5 * 60 * 1000;
let win = null, bloqueada = false, estado = {};
const archivo = () => path.join(app.getPath('userData'), 'conexion.json');
const leer = () => { try { return JSON.parse(fs.readFileSync(archivo(), 'utf8')); } catch { return {}; } };
const guardar = () => { try { fs.writeFileSync(archivo(), JSON.stringify(estado)); } catch {} };

async function hayServidor() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
  try {
    const r = await net.fetch(SITIO + '/manifest.webmanifest?c=' + Date.now(), { cache: 'no-store', signal: c.signal });
    return r.ok;
  } catch { return false; } finally { clearTimeout(t); }
}

async function revisar() {
  const ahora = Date.now();
  if (await hayServidor()) estado = { conexion: ahora, visto: ahora };
  const r = puedeUsar(estado, ahora);
  if (r.ok) estado.visto = Math.max(estado.visto || 0, ahora);
  guardar();
  if (!win) return r;
  // bloquear o desbloquear no borra nada: los datos quedan guardados en la computadora
  if (!r.ok) { bloqueada = true; win.loadFile('bloqueo.html', { query: { motivo: r.motivo } }); }
  else if (bloqueada || !win.webContents.getURL()) { bloqueada = false; win.loadURL(SITIO); }
  return r;
}

const esPropio = u => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)dioptrikgt\.com$/.test(x.hostname); } catch { return false; } };
const esGoogle = u => { try { return new URL(u).hostname === 'accounts.google.com'; } catch { return false; } };

function crear() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 900, minHeight: 600, title: 'Dioptrik', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: true }
  });
  // Google rechaza navegadores "incrustados": se presenta como Chrome y se marca que es el programa de PC
  const ua = win.webContents.getUserAgent().replace(/ (Electron|dioptrik|Dioptrik)\/[\d.]+/g, '') + ' DioptrikPC/' + app.getVersion();
  win.webContents.setUserAgent(ua);
  win.maximize();
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (esPropio(url) || esGoogle(url) || url === 'about:blank' || url.startsWith('blob:')) return { action: 'allow' };
    if (/^(https?:|mailto:|tel:|whatsapp:)/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!esPropio(url) && !esGoogle(url)) { e.preventDefault(); if (/^(https?:|mailto:|tel:|whatsapp:)/.test(url)) shell.openExternal(url); }
  });
  win.on('closed', () => { win = null; });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);
    session.defaultSession.setPermissionRequestHandler((wc, permiso, listo, d) =>
      listo(esPropio(d.requestingUrl || wc.getURL()) && ['media', 'notifications', 'clipboard-sanitized-write'].includes(permiso)));
    estado = leer();
    crear();
    ipcMain.handle('reintentar', async () => (await revisar()).ok);
    await revisar();
    setInterval(revisar, REVISAR_CADA);
  });
  app.on('window-all-closed', () => app.quit());
}
