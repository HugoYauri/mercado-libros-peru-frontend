import { API_URL } from './constantes.js';

const CLAVE_SESION = 'tablon_sesion_v1';

function leerSesionGuardada() {
  const valor = sessionStorage.getItem(CLAVE_SESION);
  if (!valor) return { token: null, usuario: null };

  let sesion;
  try {
    sesion = JSON.parse(valor);
  } catch {
    sessionStorage.removeItem(CLAVE_SESION);
    return { token: null, usuario: null };
  }

  if (
    typeof sesion?.token !== 'string' ||
    !sesion.usuario ||
    typeof sesion.usuario.correo !== 'string'
  ) {
    sessionStorage.removeItem(CLAVE_SESION);
    return { token: null, usuario: null };
  }

  return sesion;
}

const sesionInicial = leerSesionGuardada();
let tokenEnMemoria = sesionInicial.token;
let usuarioEnMemoria = sesionInicial.usuario;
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
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ token, usuario }));
  tokenEnMemoria = token;
  usuarioEnMemoria = usuario;
  notificarCambio();
}

export function limpiarSesion() {
  tokenEnMemoria = null;
  usuarioEnMemoria = null;
  sessionStorage.removeItem(CLAVE_SESION);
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
    // HU1: si el token venció o la cuenta fue bloqueada, se cierra la sesión local
    // para que las rutas privadas manden de nuevo al inicio de sesión.
    if (
      tokenEnMemoria &&
      (respuesta.status === 401 || datos?.codigo === 'CUENTA_BLOQUEADA')
    ) {
      limpiarSesion();
    }
    const mensajeError =
      datos?.msg || datos?.message || `Error del servidor (${respuesta.status})`;
    const error = new Error(mensajeError);
    error.status = respuesta.status;
    throw error;
  }

  return datos;
}
