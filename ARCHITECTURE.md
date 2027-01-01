# Arquitectura de Dioptrik

Documento de referencia para auditorías y mantenimiento. Describe qué hay en el repositorio y cómo se conecta. No contiene claves ni contraseñas.

## Estructura del repositorio

| Ruta | Qué es |
|---|---|
| `www/index.html` | Aplicación principal (web, PWA y base del APK). Es un solo archivo con HTML, CSS y JavaScript. |
| `www/portal.html` | Portal del paciente y asistente Diop para visitantes. |
| `www/web/index.html` | Landing pública de dioptrikgt.com (fondo blanco hueso fijo, sin 3D). Probador: mapa facial de 468 puntos con Human (`/ocr/v9/`) y `www/js/portal-mapa.js` (copia del bloque FM de `portal.html`: actualizar ambos) + aros de `www/js/portal-aros.js`. |
| `www/js/DiopWalkthroughManager.js` | Guías ventana por ventana con Driver.js (4 pasos por módulo). |
| `www/js/dioptrik-ui.js` | Interfaz de la Fase 1: menú en 4 secciones, buscador Ctrl+K, botón Diop IA, botón de guía y aviso para Safari. |
| `www/vendor/driver/` | Driver.js 1.3.1 (licencia MIT). Local, funciona sin conexión. |
| `www/apple-touch-icon-180.png` | Ícono de 180 × 180 para iOS y macOS, sin transparencia, sobre #0F2942. |
| `www/llms.txt` | Resumen del producto para motores de búsqueda y modelos generativos (GEO). |
| `www/novedades.json` | Novedades de la versión que se muestran dentro de la app. |
| `www/ocr/v7`, `v8`, `v9` | Modelos locales: OCR (tesseract), mapa facial (face-api) y puntos faciales (human). |
| `catalogo/` | Monturas de proveedores, índices `index.json` y `try.json`, demo y fotos de portada. |
| `docs/` | Manuales en PDF. |
| `icons/` | Íconos para el APK. |
| `.github/workflows/apk.yml` | Compila el APK de Android y lo publica en la versión `apk-latest`. |
| `capacitor.config.json` | Configuración de la app Android (Capacitor). |

## Sistema de diseño V8 (publicado en v2.101)

Los tokens viven al inicio del `<style>` de `www/index.html`.

- Marca: `--v8-navy` #142B49, `--v8-red` #D92332 (no cambian con el tema).
- Tema: `--bg`, `--card`, `--ink`, `--mut`, `--line`, `--pri`, `--red`, `--ok`, `--amb`. El color propio de cada óptica sigue sustituyendo `--pri`.
- Escalas: `--v8-fs-*` (letra), `--v8-s*` (espacios), `--v8-r-*` (radios), `--v8-sh-*` (sombras), `--v8-touch` (44 px).
- Componentes base: `.btn` (`.sec`, `.red`, `.act`, `.ghost`, `.sm`), `.card`, `.badge` (`.ok`, `.warn`, `.err`), foco visible.
- Letra Inter en `www/fonts/` (licencia OFL).

Pruebas: `python3 tests/ui_smoke.py` (sin servidor; simula la API).

El Worker sirve `/fonts/` y permite `font-src 'self'`. Quedan colores escritos a mano dentro del JavaScript (se migran módulo por módulo).

## Infraestructura en Cloudflare

| Recurso | Nombre | Función |
|---|---|---|
| Worker `negociofacil` | API principal | Sirve la app y los archivos estáticos desde GitHub, procesa la API, el portal, la IA de pago y las rutas SEO. |
| Worker `dioptrik` | Reenviador | Solo reenvía tráfico hacia `negociofacil`. **No se redespliega.** |
| D1 | Base de datos | Usuarios, documentos, planes, solicitudes del portal y bitácoras. |
| R2 `negociofacil-respaldos` | Respaldos | Respaldos de datos (`respaldo/`) y copias del código antes de cada despliegue (`codigo/`). |

Rutas que sirve el Worker para archivos de la app:

- `/ocr/v*/…`: modelos locales.
- `/catalogo/…`: monturas e índices.
- `/js/…`, `/vendor/driver/…`: scripts de la Fase 1.
- `/apple-touch-icon-180.png`, `/llms.txt`: íconos y resumen para buscadores.
- `/robots.txt`, `/sitemap.xml`: generados por el Worker.

## Diop IA

- Hoy: asistente con reglas locales y, para funciones de pago, un modelo externo que usa una clave guardada como secreto en el Worker.
- Destino de la Fase 1 y siguientes: modelos alojados en Workers AI dentro de la cuenta de Cloudflare, y ejecución local sin conexión para respuestas básicas. Pendiente de decisión y de medición de límites de uso.
- Regla clínica: Diop nunca modifica graduaciones ni emite diagnósticos médicos. Solo asiste al profesional.

## Procedimiento de despliegue

1. Guardar una copia del Worker en R2 (`codigo/negociofacil-antes-<fecha>.js`).
2. Confirmar los enlaces (bindings) y los secretos después de subir el código. Los secretos se conservan con `keep_bindings`.
3. Confirmar los horarios (crons): `0 14-17,22-23 * * *` y `0 8 * * *`.
4. Subir `www/` a GitHub; la app se actualiza en unos 5 minutos por la caché.
5. En cada entrega: subir `VERSION_APP` y `novedades.json`, revisar la sintaxis del JavaScript con `node --check`, probar y publicar en `main`.

## Pendientes conocidos

- Aviso por correo cuando un paciente agenda una cita (falta elegir el servicio de envío).
- Notificaciones push con la app cerrada.
- Fase 2 del plan maestro: Banco Nexa, FEL, puente de equipos, consola Super-Admin.
