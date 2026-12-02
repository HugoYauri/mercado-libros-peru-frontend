import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  cerrarSesion,
  suscribirSesion,
  usuarioActivo,
} from '../../assets/js/compartido/sesion.js';
import { cargarNegociaciones, leerNegociaciones } from '../../assets/js/hu4/ofertas.js';
import '../../assets/css/negociaciones.css';

export function useNegociaciones() {
  const [datos, setDatos] = useState(leerNegociaciones);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  async function recargar() {
    setCargando(true);
    try {
      const nuevosDatos = await cargarNegociaciones();
      setDatos(nuevosDatos);
      setError('');
      return nuevosDatos;
    } catch (problema) {
      setError(problema.message);
      return null;
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    const actualizar = () => {
      recargar();
    };
    actualizar();
    window.addEventListener('storage', actualizar);
    window.addEventListener('negociaciones-cambiaron', actualizar);
    return () => {
      window.removeEventListener('storage', actualizar);
      window.removeEventListener('negociaciones-cambiaron', actualizar);
    };
  }, []);

  return { ...datos, cargando, error, recargar };
}

// HU1 — Protección de rutas privadas usando useState + useEffect
export function Privado({ children }) {
  const ubicacion = useLocation();
  const [usuario, setUsuario] = useState(usuarioActivo);

  useEffect(() => {
    const actualizar = () => setUsuario(usuarioActivo());
    window.addEventListener('storage', actualizar);
    const desuscribir = suscribirSesion(actualizar);
    return () => {
      window.removeEventListener('storage', actualizar);
      desuscribir();
    };
  }, []);

  if (!usuario) {
    return (
      <Navigate
        replace
        to={`/ingresar?returnTo=${encodeURIComponent(ubicacion.pathname + ubicacion.search)}`}
      />
    );
  }
  return children;
}

export function Modal({ titulo, cerrar, children, className = '' }) {
  const dialogo = useRef(null);
  useEffect(() => {
    const elemento = dialogo.current;
    elemento.showModal();
    return () => elemento.close();
  }, []);
  return (
    <dialog
      ref={dialogo}
      className={'neg-modal ' + className}
      onCancel={cerrar}
      aria-labelledby="titulo-modal"
    >
      <div className="neg-fila">
        <h2 id="titulo-modal">{titulo}</h2>
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar ventana"
        >
          ✕
        </button>
      </div>
      {children}
    </dialog>
  );
}

export const dinero = (valor) => `S/ ${Number(valor).toFixed(2)}`;
export const fechaLegible = (valor) => new Date(valor).toLocaleString('es-PE');

export default function Marco({
  titulo,
  descripcion,
  children,
  publicaciones = false,
  acuerdos = false,
  cuenta = false,
  catalogo = false,
  ofertas = false,
  sinTitulo = false,
  migas,
  acciones,
  busquedaLocal,
}) {
  const ubicacion = useLocation();
  const [usuario, setUsuario] = useState(usuarioActivo);

  useEffect(() => {
    return suscribirSesion((nuevo) => setUsuario(nuevo));
  }, []);

  const disenoDetallado = publicaciones || acuerdos || cuenta || catalogo || ofertas;
  const prefijo = cuenta
    ? 'hu1'
    : publicaciones
      ? 'hu2'
      : acuerdos
        ? 'hu5'
        : catalogo
          ? 'hu3'
          : ofertas
            ? 'hu4'
            : 'hu2';
  const visitanteCatalogo = catalogo && !usuario;
  const nombre = usuario
    ? `${usuario.nombres.split(' ')[0]} ${usuario.apellidos.split(' ')[0]}`
    : '';
  const iniciales = usuario ? usuario.nombres[0] + usuario.apellidos[0] : '';
  const enlaces = visitanteCatalogo
    ? [
        ['/catalogo', 'Catálogo'],
        ['/#como-funciona', 'Cómo funciona'],
      ]
    : [
        ['/catalogo', 'Catálogo'],
        ['/mis-publicaciones', 'Mis publicaciones'],
        ['/favoritos', 'Favoritos'],
        ['/ofertas', 'Ofertas'],
        ['/acuerdos', 'Acuerdos'],
        ['/mi-cuenta', 'Mi cuenta'],
      ];

  // Recarga la app en su página de inicio (respeta la ruta base de GitHub Pages).
  // Con navigate('/') la ruta privada alcanzaba a redirigir a /ingresar antes.
  function salir() {
    cerrarSesion();
    window.location.assign(import.meta.env.BASE_URL);
  }

  return (
    <div className={disenoDetallado ? `neg-app ${prefijo}-app` : 'neg-app'}>
      <header className="neg-cabecera">
        <div className="neg-barra">
          <a
            className="neg-marca"
            href="/"
          >
            {disenoDetallado ? (
              <span
                className={`${prefijo}-logo`}
                aria-hidden="true"
              />
            ) : (
              '■ '
            )}
            Tablón ULima
          </a>
          <form
            action="/catalogo"
            onSubmit={
              busquedaLocal?.buscar
                ? busquedaLocal.buscar
                : busquedaLocal
                  ? (event) => event.preventDefault()
                  : undefined
            }
          >
            <input
              key={busquedaLocal ? `${prefijo}-busqueda` : 'busqueda-catalogo'}
              type={busquedaLocal ? 'search' : undefined}
              name="q"
              aria-label={
                busquedaLocal
                  ? catalogo
                    ? 'Buscar productos del catálogo'
                    : 'Buscar en mis acuerdos'
                  : 'Buscar productos'
              }
              placeholder="Buscar libros, calculadoras, apuntes…"
              value={busquedaLocal?.valor}
              onChange={
                busquedaLocal
                  ? (event) => busquedaLocal.cambiar(event.target.value)
                  : undefined
              }
            />
          </form>
          {visitanteCatalogo ? (
            <nav
              className="hu3-visitante-enlaces"
              aria-label="Acceso de visitante"
            >
              <span className="hu3-rol-visitante">Visitante</span>
              <a href="/ingresar">Ingresar</a>
              <a
                className="neg-boton"
                href="/registro"
              >
                Crear cuenta
              </a>
            </nav>
          ) : (
            <a
              className="neg-boton"
              href="/nuevo-aviso"
            >
              Publicar aviso
            </a>
          )}
          {!visitanteCatalogo &&
            (usuario && disenoDetallado ? (
              <div className={`${prefijo}-cuenta`}>
                <span className={`${prefijo}-rol`}>Estudiante</span>
                <details className={`${prefijo}-menu-cuenta`}>
                  <summary>
                    <span
                      className={`${prefijo}-avatar`}
                      aria-hidden="true"
                    >
                      {iniciales}
                    </span>
                    {nombre} <span aria-hidden="true">⌄</span>
                  </summary>
                  <div className={`${prefijo}-menu-opciones`}>
                    <a href="/mi-cuenta">Mi cuenta</a>
                    <button
                      type="button"
                      onClick={salir}
                    >
                      Cerrar sesión
                    </button>
                  </div>
                </details>
              </div>
            ) : usuario ? (
              <div>
                <a href="/mi-cuenta">{usuario.correo}</a>
                <button
                  className="neg-salir"
                  onClick={salir}
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <a href="/ingresar">Ingresar</a>
            ))}
        </div>
        {!visitanteCatalogo && (
          <nav
            className="neg-navegacion"
            aria-label="Navegación principal"
          >
            {enlaces.map(([ruta, etiqueta]) => {
              let activo = ubicacion.pathname.startsWith(ruta);
              if (publicaciones) activo = ruta === '/mis-publicaciones';
              if (acuerdos) activo = ruta === '/acuerdos';
              if (catalogo && ['/aviso', '/vendedor'].includes(ubicacion.pathname))
                activo = ruta === '/catalogo';
              return (
                <a
                  key={ruta}
                  href={ruta}
                  aria-current={activo ? 'page' : undefined}
                >
                  {etiqueta}
                </a>
              );
            })}
          </nav>
        )}
      </header>
      <main className="neg-contenido">
        {disenoDetallado ? (
          <>
            {migas && (
              <nav
                className={`${prefijo}-migas`}
                aria-label="Ruta de navegación"
              >
                {migas}
              </nav>
            )}
            {!sinTitulo && (
              <div className={`${prefijo}-titulo-fila`}>
                <div>
                  <h1>{titulo}</h1>
                  {descripcion && <p className="neg-subtitulo">{descripcion}</p>}
                </div>
                {acciones}
              </div>
            )}
          </>
        ) : (
          <>
            <h1>{titulo}</h1>
            <p className="neg-subtitulo">{descripcion}</p>
          </>
        )}
        {children}
      </main>
      <footer className="neg-pie">
        {disenoDetallado ? (
          <div className={`${prefijo}-pie-interior`}>
            <span>
              Universidad de Lima · Campus Monterrico · Av. Javier Prado Este 4600
            </span>
            <div>
              <a href="/#normas">Normas del tablón</a>
              <a href="mailto:tablon@ulima.edu.pe">Mesa de ayuda</a>
              <a href="mailto:tablon@ulima.edu.pe">tablon@ulima.edu.pe</a>
            </div>
          </div>
        ) : (
          <>
            Universidad de Lima · Campus Monterrico ·{' '}
            <a href="/#normas">Normas del tablón</a>
          </>
        )}
      </footer>
    </div>
  );
}
