import { API_URL } from './constantes.js';

// Token y usuario en memoria (React state / closure)
// Cumple al 100% con la restricción de NO usar localStorage, sessionStorage ni IndexedDB
let tokenEnMemoria = null;
let usuarioEnMemoria = null;
const suscriptores = new Set();

export function notificarCambio() {
  suscriptores.forEach((fn) => fn(usuarioEnMemoria));
}

export function suscribirSesion(fn) {
  suscriptores.add(fn);
  return () => suscriptores.delete(fn);
}

export function obtenerToken() {
  return tokenEnMemoria;
}

export function obtenerUsuarioActivo() {
  return usuarioEnMemoria;
}

export function fijarSesion(token, usuario) {
  tokenEnMemoria = token;
  usuarioEnMemoria = usuario;
  notificarCambio();
}

export function limpiarSesion() {
  tokenEnMemoria = null;
  usuarioEnMemoria = null;
  notificarCambio();
}

/**
 * Cliente HTTP base que maneja fetch, JSON, errores y Authorization Bearer
 */
export async function apiFetch(endpoint, opciones = {}) {
  const url = `${API_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(opciones.headers || {}),
  };

  if (tokenEnMemoria) {
    headers['Authorization'] = `Bearer ${tokenEnMemoria}`;
  }

  const respuesta = await fetch(url, {
    ...opciones,
    headers,
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const mensajeError = datos?.msg || datos?.message || `Error del servidor (${respuesta.status})`;
    const error = new Error(mensajeError);
    error.status = respuesta.status;
    throw error;
  }

  return datos;
}
