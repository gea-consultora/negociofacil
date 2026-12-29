// Regla de uso sin internet: máximo 48 horas desde la última conexión con el servidor.
const MAXIMO = 48 * 60 * 60 * 1000;
const HOLGURA = 10 * 60 * 1000; // diferencias pequeñas del reloj

// estado = { conexion: última vez con servidor, visto: hora más alta registrada }
function puedeUsar(estado, ahora) {
  const { conexion = 0, visto = 0 } = estado || {};
  if (!conexion) return { ok: false, motivo: 'primera' };
  if (ahora < Math.max(visto, conexion) - HOLGURA) return { ok: false, motivo: 'reloj' };
  if (ahora - conexion > MAXIMO) return { ok: false, motivo: 'vencido' };
  return { ok: true, quedan: MAXIMO - (ahora - conexion) };
}
module.exports = { puedeUsar, MAXIMO };
