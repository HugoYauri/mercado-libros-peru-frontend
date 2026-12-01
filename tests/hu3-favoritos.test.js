import assert from 'node:assert/strict';
import test from 'node:test';

const almacenamiento = new Map();
globalThis.sessionStorage = {
  getItem: (k) => (almacenamiento.has(k) ? almacenamiento.get(k) : null),
  setItem: (k, v) => almacenamiento.set(k, String(v)),
  removeItem: (k) => almacenamiento.delete(k),
};

const { fijarSesion, limpiarSesion } = await import('../assets/js/compartido/api.js');
const {
  cargarFavoritos,
  favoritos,
  esFavorito,
  alternarFavorito,
  cargarPerfilVendedor,
} = await import('../assets/js/compartido/storage.js');

test('cargarFavoritos sin sesión devuelve listas vacías sin llamar al API', async () => {
  limpiarSesion();
  let llamado = false;
  globalThis.fetch = async () => {
    llamado = true;
    return new Response('{}', { status: 200 });
  };
  const res = await cargarFavoritos();
  assert.equal(llamado, false);
  assert.deepEqual(res, { ids: [], avisos: [] });
});

test('cargarFavoritos y alternarFavorito consumen GET, POST y DELETE /api/favoritos', async () => {
  fijarSesion('jwt-demo', { correo: 'rosa.quispe@aloe.ulima.edu.pe', nombres: 'Rosa', apellidos: 'Quispe' });
  const llamadas = [];

  globalThis.fetch = async (url, opciones = {}) => {
    llamadas.push({ url, metodo: opciones.method || 'GET' });
    if (url.endsWith('/api/favoritos') && (!opciones.method || opciones.method === 'GET')) {
      return new Response(
        JSON.stringify({
          ids: [10],
          avisos: [{ id: 10, title: 'Cálculo Stewart', price: 95, status: 'Publicado' }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }
    return new Response(JSON.stringify({ msg: '', guardado: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  await cargarFavoritos();
  assert.deepEqual(favoritos(), [10]);
  assert.equal(esFavorito(10), true);

  const quitado = await alternarFavorito(10);
  assert.equal(quitado, false);
  assert.equal(esFavorito(10), false);

  const agregado = await alternarFavorito(25);
  assert.equal(agregado, true);
  assert.equal(esFavorito(25), true);

  assert.equal(llamadas[0].metodo, 'GET');
  assert.equal(llamadas[1].metodo, 'DELETE');
  assert.equal(llamadas[2].metodo, 'POST');
});

test('cargarPerfilVendedor consulta GET /api/vendedores/:correo', async () => {
  globalThis.fetch = async (url) => {
    assert.match(url, /\/api\/vendedores\/diego\.salazar%40aloe\.ulima\.edu\.pe$/);
    return new Response(
      JSON.stringify({
        vendedor: {
          correo: 'diego.salazar@aloe.ulima.edu.pe',
          nombres: 'Diego',
          apellidos: 'Salazar',
          carrera: 'Ingeniería de Sistemas',
          ciclo: '5',
        },
        acuerdosCerrados: 3,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };

  const datos = await cargarPerfilVendedor('diego.salazar@aloe.ulima.edu.pe');
  assert.equal(datos.vendedor.nombres, 'Diego');
  assert.equal(datos.acuerdosCerrados, 3);
});
