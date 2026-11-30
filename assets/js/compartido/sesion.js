import {
  apiFetch,
  fijarSesion,
  limpiarSesion,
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

// Guardar cambios en el perfil del usuario activo
export async function guardarUsuario(datos) {
  const respuesta = await apiFetch('/api/auth/perfil', {
    method: 'PUT',
    body: JSON.stringify(datos),
  });

  if (respuesta.usuario) {
    const token = (await import('./api.js')).obtenerToken();
    fijarSesion(token, respuesta.usuario);
    return respuesta.usuario;
  }
  return respuesta;
}

// Cambiar contraseña en el backend
export async function cambiarClave(actual, nueva) {
  return await apiFetch('/api/auth/clave', {
    method: 'PUT',
    body: JSON.stringify({ actual, nueva }),
  });
}

// Recuperación de contraseña
export function solicitarRecuperacion(correo) {
  return 'token-demo-recuperacion';
}

export function recuperarClave(token, nueva) {
  if (!claveValida(nueva)) {
    throw new Error('La nueva contraseña requiere 8 caracteres, una mayúscula y un número.');
  }
  return true;
}

export function usuarios() {
  const activo = usuarioActivo();
  return activo ? [activo] : [];
}

export function guardarUsuarios() {}

// Consulta de perfil público de un vendedor
export async function perfilPublico(correo) {
  if (!correo) return null;
  const activo = usuarioActivo();
  if (activo && activo.correo === correo) return activo;
  return { correo, nombres: 'Estudiante', apellidos: 'ULima', carrera: 'Sistemas', ciclo: '5' };
}

export { suscribirSesion };
