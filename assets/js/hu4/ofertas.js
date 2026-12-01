import { apiFetch } from '../compartido/api.js';
import { usuarioActivo, correoActivo, guardarPerfil } from '../compartido/sesion.js';
import { guardarAviso } from '../compartido/storage.js';
import { leerAcuerdos } from '../hu5/acuerdos.js';

let negociacionesEnCache = { ofertas: [], acuerdos: [] };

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

export async function cargarNegociaciones() {
  const [datosOfertas, acuerdos] = await Promise.all([leerOfertas(), leerAcuerdos()]);
  const ofertas = [...datosOfertas.recibidas, ...datosOfertas.enviadas];

  ofertas.forEach((oferta) => {
    if (oferta.aviso) guardarAviso(oferta.aviso);
    (oferta.perfiles || []).forEach(guardarPerfil);
  });
  acuerdos.forEach((acuerdo) => {
    if (acuerdo.aviso) guardarAviso(acuerdo.aviso);
    (acuerdo.perfiles || []).forEach(guardarPerfil);
  });

  negociacionesEnCache = { ofertas, acuerdos };
  return negociacionesEnCache;
}

export function leerNegociaciones() {
  return negociacionesEnCache;
}

export function guardarNegociaciones(datos) {
  negociacionesEnCache = datos;
}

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
