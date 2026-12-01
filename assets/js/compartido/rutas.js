// Restaura rutas directas desde 404.html en GitHub Pages y compatibilidad de marcadores.
const rutasAnteriores = {
  Landing: '/',
  IniciarSesion: '/ingresar',
  Registro: '/registro',
  RecuperarContrasena: '/recuperar-contrasena',
  MiCuenta: '/mi-cuenta',
  MensajesAcceso: '/mensajes-acceso',
  AccesoDenegado: '/acceso-denegado',
  PaginaNoEncontrada: '/no-encontrado',
  MisPublicaciones: '/mis-publicaciones',
  NuevoAviso: '/nuevo-aviso',
  FotografiasAviso: '/fotografias-aviso',
  Catalogo: '/catalogo',
  DetalleAviso: '/aviso',
  Favoritos: '/favoritos',
  PerfilVendedor: '/vendedor',
};

export function limpiarDireccionAnterior() {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const parametros = new URLSearchParams(location.search);
  const rutaRedirigida = parametros.get('__ruta');
  if (rutaRedirigida) {
    history.replaceState(null, '', base + rutaRedirigida);
    return;
  }

  const nombre = location.pathname
    .split('/')
    .pop()
    .replace(/\.html$/i, '');
  const nuevaRuta = rutasAnteriores[nombre];
  if (nuevaRuta) {
    history.replaceState(null, '', base + nuevaRuta + location.search + location.hash);
  }
}
