import { apiFetch } from '../compartido/api.js';

export function exigirAdministrador() {}

export function reportes() {
  return [];
}

export function reportar() {}

export async function obtenerMetricas() {
  return await apiFetch('/api/admin/metricas');
}

export async function obtenerUsuarios() {
  return await apiFetch('/api/admin/usuarios');
}

export async function bloquearUsuario(id, bloqueado, motivo = '') {
  return await apiFetch(`/api/admin/usuarios/${id}/bloquear`, {
    method: 'POST',
    body: JSON.stringify({ bloqueado, motivo }),
  });
}

export async function obtenerReportes() {
  return await apiFetch('/api/admin/reportes');
}

export async function resolverReporte(id, accion, resolucion = '') {
  return await apiFetch(`/api/admin/reportes/${id}/resolver`, {
    method: 'POST',
    body: JSON.stringify({ accion, resolucion }),
  });
}
