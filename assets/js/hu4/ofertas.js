import { apiFetch } from '../compartido/api.js';
import { usuarioActivo, correoActivo } from '../compartido/sesion.js';

export function exigirUsuario() {
  const usuario = usuarioActivo();
  if (!usuario) throw new Error('Inicia sesión para continuar.');
  return usuario.correo;
}

export function esParticipante(registro, correo) {
  return registro.comprador === correo || registro.vendedor === correo;
}

export function exigirDisponible() {}

export async function leerOfertas() {
  return await apiFetch('/api/ofertas');
}

export function leerNegociaciones() {
  return { ofertas: [], acuerdos: [] };
}

export function guardarNegociaciones() {}

export async function enviarOferta(idAviso, valor, mensaje = '') {
  const respuesta = await apiFetch('/api/ofertas', {
    method: 'POST',
    body: JSON.stringify({
      avisoId: idAviso,
      valor,
      mensaje,
    }),
  });
  return respuesta.id;
}

export async function responderOferta(id, accion, valor, mensaje = '') {
  return await apiFetch(`/api/ofertas/${id}/responder`, {
    method: 'POST',
    body: JSON.stringify({
      accion,
      valor,
      mensaje,
    }),
  });
}
