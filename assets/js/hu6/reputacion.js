import { apiFetch } from '../compartido/api.js';

export function calificaciones() {
  return [];
}

export async function obtenerCalificaciones() {
  return await apiFetch('/api/calificaciones');
}

export async function calificar(acuerdoId, puntaje, comentario = '') {
  return await apiFetch('/api/calificaciones', {
    method: 'POST',
    body: JSON.stringify({
      acuerdoId,
      puntaje,
      comentario,
    }),
  });
}

export function reputacion(correo) {
  return { recibidas: [], promedio: 5 };
}
