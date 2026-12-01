import test from 'node:test';
import assert from 'node:assert/strict';

function almacenamientoEnMemoria() {
  const datos = new Map();
  return {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => datos.set(clave, String(valor)),
    removeItem: (clave) => datos.delete(clave),
  };
}

globalThis.sessionStorage = almacenamientoEnMemoria();
const api = await import('../assets/js/compartido/api.js');

test('restaura la sesión después de recargar la aplicación', async () => {
  const usuario = { correo: 'rosa@aloe.ulima.edu.pe', rol: 'usuario' };
  api.fijarSesion('token-de-prueba', usuario);

  const recargada = await import('../assets/js/compartido/api.js?recarga');

  assert.equal(recargada.obtenerToken(), 'token-de-prueba');
  assert.deepEqual(recargada.obtenerUsuarioActivo(), usuario);
});

test('cerrar sesión elimina la sesión persistida', async () => {
  api.limpiarSesion();

  const recargada = await import('../assets/js/compartido/api.js?cerrada');

  assert.equal(recargada.obtenerToken(), null);
  assert.equal(recargada.obtenerUsuarioActivo(), null);
});
