import { apiFetch } from './api.js';
import { usuarioActivo, correoActivo, guardarPerfil } from './sesion.js';

let avisosEnCache = [];
let favoritosIdsEnCache = [];
let favoritosAvisosEnCache = [];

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
  if (filtros.vendedor) params.set('vendedor', filtros.vendedor);
  if (filtros.pagina) params.set('pagina', filtros.pagina);
  if (filtros.limite) params.set('limite', filtros.limite);

  const query = params.toString() ? `?${params.toString()}` : '';
  const data = await apiFetch(`/api/avisos${query}`);
  avisosEnCache = data.avisos || [];
  avisosEnCache.forEach((aviso) => guardarPerfil(aviso.vendedorPerfil));
  return avisosEnCache;
}

export function avisos() {
  return avisosEnCache;
}

export function guardarAvisos(lista) {
  avisosEnCache = lista;
}

export function guardarAviso(aviso) {
  guardarPerfil(aviso.vendedorPerfil);
  const idx = avisosEnCache.findIndex((a) => String(a.id) === String(aviso.id));
  if (idx >= 0) avisosEnCache[idx] = aviso;
  else avisosEnCache.unshift(aviso);
}

export function obtenerAviso(id) {
  return avisosEnCache.find((aviso) => String(aviso.id) === String(id));
}

export async function cargarAviso(id) {
  const aviso = await apiFetch(`/api/avisos/${id}`);
  guardarAviso(aviso);
  return aviso;
}

export async function misAvisos() {
  const propios = await apiFetch('/api/avisos/mis');
  propios.forEach(guardarAviso);
  return propios;
}

export async function crearAviso(datos) {
  return await apiFetch('/api/avisos', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export async function editarAviso(id, datos) {
  return await apiFetch(`/api/avisos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });
}

export async function duplicarAviso(id) {
  return await apiFetch(`/api/avisos/${id}/duplicar`, {
    method: 'POST',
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

// HU3 — Favoritos conectados al API REST
export async function cargarFavoritos() {
  if (!usuarioActivo()) {
    favoritosIdsEnCache = [];
    favoritosAvisosEnCache = [];
    return { ids: [], avisos: [] };
  }
  const data = await apiFetch('/api/favoritos');
  favoritosIdsEnCache = (data.ids || []).map((id) => Number(id));
  favoritosAvisosEnCache = data.avisos || [];
  favoritosAvisosEnCache.forEach((aviso) => guardarAviso(aviso));
  return { ids: favoritosIdsEnCache, avisos: favoritosAvisosEnCache };
}

export function favoritos() {
  return favoritosIdsEnCache;
}

export function avisosFavoritos() {
  return favoritosAvisosEnCache;
}

export function esFavorito(id) {
  return favoritosIdsEnCache.some((guardadoId) => String(guardadoId) === String(id));
}

export async function alternarFavorito(id) {
  const avisoId = Number(id);
  const yaGuardado = esFavorito(avisoId);

  if (yaGuardado) {
    await apiFetch(`/api/favoritos/${avisoId}`, { method: 'DELETE' });
    favoritosIdsEnCache = favoritosIdsEnCache.filter((item) => item !== avisoId);
    favoritosAvisosEnCache = favoritosAvisosEnCache.filter((a) => Number(a.id) !== avisoId);
    return false;
  }

  await apiFetch(`/api/favoritos/${avisoId}`, { method: 'POST' });
  if (!favoritosIdsEnCache.includes(avisoId)) {
    favoritosIdsEnCache = [avisoId, ...favoritosIdsEnCache];
  }
  const avisoLocal = obtenerAviso(avisoId);
  if (avisoLocal && !favoritosAvisosEnCache.some((a) => Number(a.id) === avisoId)) {
    favoritosAvisosEnCache = [avisoLocal, ...favoritosAvisosEnCache];
  }
  return true;
}

// HU3 — Perfil público de un vendedor desde el API REST
export async function cargarPerfilVendedor(correo) {
  const data = await apiFetch(`/api/vendedores/${encodeURIComponent(correo)}`);
  if (data?.vendedor) {
    guardarPerfil(data.vendedor);
  }
  return {
    vendedor: data?.vendedor || null,
    acuerdosCerrados: Number(data?.acuerdosCerrados || 0),
  };
}

export async function listarFotos() {
  return [];
}

export async function guardarFotos() {}

export { usuarioActivo, correoActivo };
