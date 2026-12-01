import { apiFetch } from '../compartido/api.js';
import { obtenerCatalogos } from '../compartido/storage.js';

// Puntos de encuentro desde la base de datos (GET /api/catalogos)
export async function obtenerPuntosEncuentro() {
  const catalogos = await obtenerCatalogos();
  return catalogos.puntosEncuentro || [];
}

// Obtener acuerdos desde el backend
export async function leerAcuerdos() {
  return await apiFetch('/api/acuerdos');
}

// Actualizar acuerdo: coordinar, aprobar, entregar o cancelar (HU5)
export async function actualizarAcuerdo(id, accion, campos = {}) {
  return await apiFetch(`/api/acuerdos/${id}/accion`, {
    method: 'POST',
    body: JSON.stringify({
      accion,
      punto: campos.punto,
      // Se envía en ISO para que el servidor (Render, en UTC) guarde la hora correcta de Lima
      fecha: campos.fecha ? new Date(campos.fecha).toISOString() : undefined,
      motivo: campos.motivo,
    }),
  });
}
