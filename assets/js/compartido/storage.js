import { apiFetch } from './api.js';
import { usuarioActivo, correoActivo } from './sesion.js';

let avisosEnCache = [];

export function formatoPrecio(precio) {
  return `S/ ${Number(precio).toFixed(2)}`;
}

export function escapar(texto) {
  return String(texto ?? '').replace(
    /[&<>"']/g,
    (caracter) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[caracter],
  );
}

// Obtener avisos públicos (HU3 - Catálogo)
export async function cargarAvisos(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.q) params.set('q', filtros.q);
  if (filtros.categoria) params.set('categoria', filtros.categoria);
  if (filtros.condicion) params.set('condicion', filtros.condicion);
  if (filtros.minPrecio) params.set('minPrecio', filtros.minPrecio);
  if (filtros.maxPrecio) params.set('maxPrecio', filtros.maxPrecio);
  if (filtros.orden) params.set('orden', filtros.orden);
  if (filtros.pagina) params.set('pagina', filtros.pagina);
  if (filtros.limite) params.set('limite', filtros.limite);

  const query = params.toString() ? `?${params.toString()}` : '';
  const data = await apiFetch(`/api/avisos${query}`);
  avisosEnCache = data.avisos || [];
  return avisosEnCache;
}

export function avisos() {
  return avisosEnCache;
}

export function guardarAvisos(lista) {
  avisosEnCache = lista;
}

export function guardarAviso(aviso) {
  const idx = avisosEnCache.findIndex((a) => a.id === aviso.id);
  if (idx >= 0) avisosEnCache[idx] = aviso;
  else avisosEnCache.unshift(aviso);
}

export async function obtenerAviso(id) {
  return await apiFetch(`/api/avisos/${id}`);
}

export async function misAvisos() {
  return await apiFetch('/api/avisos/mis');
}

export async function crearAviso(datos) {
  return await apiFetch('/api/avisos', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export async function cambiarEstadoAviso(id, estado) {
  return await apiFetch(`/api/avisos/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
}

export async function obtenerCatalogos() {
  return await apiFetch('/api/catalogos');
}

export function favoritos() {
  return [];
}

export function alternarFavorito() {
  return false;
}

export async function listarFotos() {
  return [];
}

export async function guardarFotos() {}

export { usuarioActivo, correoActivo };
