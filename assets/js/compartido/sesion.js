import {
  apiFetch,
  fijarSesion,
  limpiarSesion,
  obtenerToken,
  obtenerUsuarioActivo,
  suscribirSesion,
} from './api.js';

// Retorna el usuario activo en memoria
export function usuarioActivo() {
  return obtenerUsuarioActivo();
}

export function leerUsuario() {
  return usuarioActivo();
}

export function correoActivo() {
  return usuarioActivo()?.correo || '';
}

export function esAdministrador() {
  return usuarioActivo()?.rol === 'administrador';
}

export function claveValida(clave) {
  return (
    typeof clave === 'string' &&
    clave.length >= 8 &&
    /[A-Z]/.test(clave) &&
    /[0-9]/.test(clave)
  );
}

// Iniciar sesión con la API REST (Node + Express + Prisma)
export async function iniciarSesion(correo, clave) {
  const normalizado = correo.trim().toLowerCase();
  const respuesta = await apiFetch('/api/auth/ingresar', {
    method: 'POST',
    body: JSON.stringify({ correo: normalizado, clave }),
  });

  if (respuesta.token && respuesta.usuario) {
    fijarSesion(respuesta.token, respuesta.usuario);
    return respuesta.usuario;
  }
  throw new Error(respuesta.msg || 'Error al iniciar sesión');
}

// Cerrar sesión limpiando la memoria
export function cerrarSesion() {
  limpiarSesion();
}

// Registrar usuario nuevo con la API REST
export async function registrarUsuario(datos) {
  const correo = datos.correo.trim().toLowerCase();
  return await apiFetch('/api/auth/registro', {
    method: 'POST',
    body: JSON.stringify({
      correo,
      clave: datos.clave,
      nombres: datos.nombres.trim(),
      apellidos: datos.apellidos.trim(),
      carrera: datos.carrera,
      ciclo: datos.ciclo,
    }),
  });
}

// Vuelve a leer la cuenta desde el backend (GET /api/auth/perfil) para que
// los datos en pantalla no queden desactualizados respecto a la BD.
export async function refrescarSesion() {
  const token = obtenerToken();
  if (!token) return null;
  const respuesta = await apiFetch('/api/auth/perfil');
  fijarSesion(token, respuesta.usuario);
  return respuesta.usuario;
}

// Guardar cambios en el perfil del usuario activo (PUT /api/auth/perfil)
export async function guardarUsuario(datos) {
  const respuesta = await apiFetch('/api/auth/perfil', {
    method: 'PUT',
    body: JSON.stringify(datos),
  });
  fijarSesion(obtenerToken(), respuesta.usuario);
  return respuesta.usuario;
}

// Cambiar contraseña en el backend (PUT /api/auth/clave)
export async function cambiarClave(actual, nueva) {
  return await apiFetch('/api/auth/clave', {
    method: 'PUT',
    body: JSON.stringify({ actual, nueva }),
  });
}

// Recuperación de contraseña — paso 1 (POST /api/auth/recuperaciones).
// Devuelve { msg, minutos, tokenDemo? }. tokenDemo solo llega en modo demo,
// porque el proyecto no envía correos reales.
export async function solicitarRecuperacion(correo) {
  return await apiFetch('/api/auth/recuperaciones', {
    method: 'POST',
    body: JSON.stringify({ correo: correo.trim().toLowerCase() }),
  });
}

// Recuperación — paso 2: comprobar que el enlace sigue vigente.
export async function validarRecuperacion(token) {
  return await apiFetch(`/api/auth/recuperaciones/${encodeURIComponent(token)}`);
}

// Recuperación — paso 3: guardar la nueva contraseña (el enlace queda usado).
export async function recuperarClave(token, nueva) {
  if (!claveValida(nueva)) {
    throw new Error(
      'La nueva contraseña requiere 8 caracteres, una mayúscula y un número.',
    );
  }
  return await apiFetch(`/api/auth/recuperaciones/${encodeURIComponent(token)}`, {
    method: 'PUT',
    body: JSON.stringify({ clave: nueva }),
  });
}

// Catálogos que usa la cuenta (carreras y puntos de encuentro) desde GET /api/catalogos
export async function obtenerCatalogoCuenta() {
  const catalogos = await apiFetch('/api/catalogos');
  return {
    carreras: catalogos.carreras || [],
    puntosEncuentro: catalogos.puntosEncuentro || [],
  };
}

export function usuarios() {
  const activo = usuarioActivo();
  return activo ? [activo] : [];
}

export function guardarUsuarios() {}

// Perfiles públicos que llegan del backend (ofertas, acuerdos y avisos).
// Ya no hay nombres escritos a mano: todo viene del API.
const perfilesEnCache = {};

export function guardarPerfil(perfil) {
  if (perfil?.correo) perfilesEnCache[perfil.correo] = perfil;
}

function nombreDesdeCorreo(correo) {
  // "diego.salazar@..." → { nombres: "Diego", apellidos: "Salazar" }
  const partes = correo
    .split('@')[0]
    .split('.')
    .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1));
  return { nombres: partes[0] || correo, apellidos: partes.slice(1).join(' ') };
}

export function perfilPublico(correo) {
  if (!correo) return null;
  const activo = usuarioActivo();
  if (activo && activo.correo === correo) return activo;
  return (
    perfilesEnCache[correo] || {
      correo,
      ...nombreDesdeCorreo(correo),
      carrera: '',
      ciclo: '',
    }
  );
}

export { suscribirSesion };
