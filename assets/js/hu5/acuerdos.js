import { apiFetch } from '../compartido/api.js';
import { usuarioActivo } from '../compartido/sesion.js';

export const puntosCampus = [
  'Biblioteca, ingreso principal',
  'Pabellón W, primer piso',
  'Cafetería central',
  'Ingreso principal del campus',
];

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
      fecha: campos.fecha,
      motivo: campos.motivo,
    }),
  });
}
