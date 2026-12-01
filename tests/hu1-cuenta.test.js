// HU1 — Pruebas del servicio de sesión (assets/js/compartido/sesion.js).
// Se simula fetch para comprobar qué endpoint se llama y cómo se maneja la respuesta.
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

function memoria() {
  const datos = new Map();
  return {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => datos.set(clave, String(valor)),
    removeItem: (clave) => datos.delete(clave),
    clear: () => datos.clear(),
  };
}
globalThis.sessionStorage = memoria();

let llamadas = [];
let respuestas = [];
globalThis.fetch = async (url, opciones = {}) => {
  llamadas.push({
    url,
    ...opciones,
    body: opciones.body ? JSON.parse(opciones.body) : null,
  });
  const { status = 200, datos = {} } = respuestas.shift() ?? {};
  return { ok: status < 400, status, json: async () => datos };
};

const cuenta = await import('../assets/js/compartido/sesion.js');
const api = await import('../assets/js/compartido/api.js');
const rosa = { correo: 'rosa.quispe@aloe.ulima.edu.pe', rol: 'usuario', nombres: 'Rosa' };

beforeEach(() => {
  llamadas = [];
  respuestas = [];
  api.limpiarSesion();
});

test('iniciar sesión guarda el token y normaliza el correo', async () => {
  respuestas.push({ datos: { token: 'jwt-1', usuario: rosa } });
  await cuenta.iniciarSesion('  Rosa.Quispe@ALOE.ulima.edu.pe ', 'Rosa2026!');
  assert.match(llamadas[0].url, /\/api\/auth\/ingresar$/);
  assert.equal(llamadas[0].body.correo, 'rosa.quispe@aloe.ulima.edu.pe');
  assert.equal(api.obtenerToken(), 'jwt-1');
  assert.equal(cuenta.usuarioActivo().correo, rosa.correo);
});

test('las peticiones privadas envían Authorization: Bearer', async () => {
  api.fijarSesion('jwt-2', rosa);
  respuestas.push({ datos: { usuario: { ...rosa, telefono: '987654321' } } });
  await cuenta.refrescarSesion();
  assert.match(llamadas[0].url, /\/api\/auth\/perfil$/);
  assert.equal(llamadas[0].headers.Authorization, 'Bearer jwt-2');
  assert.equal(cuenta.usuarioActivo().telefono, '987654321');
});

test('un 401 con sesión activa cierra la sesión', async () => {
  api.fijarSesion('jwt-vencido', rosa);
  respuestas.push({ status: 401, datos: { msg: 'Tu sesión venció.' } });
  await assert.rejects(cuenta.refrescarSesion(), /venció/);
  assert.equal(api.obtenerToken(), null);
  assert.equal(cuenta.usuarioActivo(), null);
});

test('una cuenta bloqueada pierde la sesión', async () => {
  api.fijarSesion('jwt-3', rosa);
  respuestas.push({
    status: 403,
    datos: { msg: 'bloqueada', codigo: 'CUENTA_BLOQUEADA' },
  });
  await assert.rejects(cuenta.refrescarSesion());
  assert.equal(cuenta.usuarioActivo(), null);
});

test('un 403 de permisos (no admin) no cierra la sesión', async () => {
  api.fijarSesion('jwt-4', rosa);
  respuestas.push({ status: 403, datos: { msg: 'Acceso denegado' } });
  await assert.rejects(api.apiFetch('/api/admin/metricas'));
  assert.equal(api.obtenerToken(), 'jwt-4');
});

test('guardar el perfil envía el punto preferido y actualiza la sesión', async () => {
  api.fijarSesion('jwt-5', rosa);
  respuestas.push({
    datos: { usuario: { ...rosa, puntoPreferido: 'Cafetería central' } },
  });
  await cuenta.guardarUsuario({
    nombres: 'Rosa',
    apellidos: 'Quispe',
    puntoPreferido: 'Cafetería central',
  });
  assert.equal(llamadas[0].method, 'PUT');
  assert.equal(llamadas[0].body.puntoPreferido, 'Cafetería central');
  assert.equal(cuenta.usuarioActivo().puntoPreferido, 'Cafetería central');
  assert.equal(api.obtenerToken(), 'jwt-5');
});

test('recuperación: solicitar, validar y restablecer usan el API', async () => {
  respuestas.push({ datos: { msg: 'ok', minutos: 15, tokenDemo: 'abc' } });
  const solicitud = await cuenta.solicitarRecuperacion(' Rosa.Quispe@aloe.ulima.edu.pe');
  assert.equal(llamadas[0].method, 'POST');
  assert.match(llamadas[0].url, /\/api\/auth\/recuperaciones$/);
  assert.equal(llamadas[0].body.correo, 'rosa.quispe@aloe.ulima.edu.pe');
  assert.equal(solicitud.tokenDemo, 'abc');

  respuestas.push({ datos: { valido: true } });
  await cuenta.validarRecuperacion('abc');
  assert.match(llamadas[1].url, /\/api\/auth\/recuperaciones\/abc$/);

  respuestas.push({ datos: { msg: 'Contraseña actualizada.' } });
  await cuenta.recuperarClave('abc', 'Nueva2026');
  assert.equal(llamadas[2].method, 'PUT');
  assert.equal(llamadas[2].body.clave, 'Nueva2026');
});

test('recuperación rechaza una contraseña débil sin llamar al API', async () => {
  await assert.rejects(cuenta.recuperarClave('abc', 'debil'), /8 caracteres/);
  assert.equal(llamadas.length, 0);
});

test('el catálogo de cuenta trae carreras y puntos desde el API', async () => {
  respuestas.push({
    datos: { carreras: ['Economía'], puntosEncuentro: ['Cafetería central'] },
  });
  const catalogo = await cuenta.obtenerCatalogoCuenta();
  assert.match(llamadas[0].url, /\/api\/catalogos$/);
  assert.deepEqual(catalogo, {
    carreras: ['Economía'],
    puntosEncuentro: ['Cafetería central'],
  });
});
