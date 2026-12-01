import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import Landing from './pages/cuenta/Landing.jsx';
import IniciarSesion from './pages/cuenta/IniciarSesion.jsx';
import Registro from './pages/cuenta/Registro.jsx';
import RecuperarContrasena from './pages/cuenta/RecuperarContrasena.jsx';
import MiCuenta from './pages/cuenta/MiCuenta.jsx';
import MensajesAcceso from './pages/cuenta/MensajesAcceso.jsx';
import AccesoDenegado from './pages/cuenta/AccesoDenegado.jsx';
import PaginaNoEncontrada from './pages/cuenta/PaginaNoEncontrada.jsx';
import MisPublicaciones from './pages/publicaciones/MisPublicaciones.jsx';
import NuevoAviso from './pages/publicaciones/NuevoAviso.jsx';
import FotografiasAviso from './pages/publicaciones/FotografiasAviso.jsx';
import Catalogo from './pages/catalogo/Catalogo.jsx';
import DetalleAviso from './pages/catalogo/DetalleAviso.jsx';
import Favoritos from './pages/catalogo/Favoritos.jsx';
import PerfilVendedor from './pages/catalogo/PerfilVendedor.jsx';
import Ofertas from './pages/ofertas/Ofertas.jsx';
import DetalleOferta from './pages/ofertas/DetalleOferta.jsx';
import MisAcuerdos from './pages/acuerdos/MisAcuerdos.jsx';
import DetalleAcuerdo from './pages/acuerdos/DetalleAcuerdo.jsx';
import { Privado } from './pages/compartido/Marco.jsx';

// Convierte enlaces internos <a href="/..."> y formularios <form action="/catalogo">
// en navegación SPA de React Router para conservar la sesión y funcionar en GitHub Pages.
function EnrutadorEnlaces({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    function manejarClic(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const enlace = event.target.closest('a');
      if (!enlace || enlace.target || enlace.hasAttribute('download')) return;

      const href = enlace.getAttribute('href');
      if (!href || !href.startsWith('/') || href.startsWith('//')) return;

      event.preventDefault();
      const menuDesplegable = enlace.closest('details');
      if (menuDesplegable) menuDesplegable.open = false;

      navigate(href);

      const indiceHash = href.indexOf('#');
      if (indiceHash >= 0) {
        const idSeccion = href.slice(indiceHash + 1);
        setTimeout(() => {
          document.getElementById(idSeccion)?.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      } else {
        window.scrollTo(0, 0);
      }
    }

    function manejarEnvio(event) {
      if (event.defaultPrevented) return;
      const formulario = event.target;
      const accion = formulario?.getAttribute?.('action');
      if (!accion || !accion.startsWith('/') || accion.startsWith('//')) return;

      event.preventDefault();
      const parametros = new URLSearchParams(new FormData(formulario));
      const consulta = parametros.toString();
      navigate(consulta ? `${accion}?${consulta}` : accion);
      window.scrollTo(0, 0);
    }

    document.addEventListener('click', manejarClic);
    document.addEventListener('submit', manejarEnvio);
    return () => {
      document.removeEventListener('click', manejarClic);
      document.removeEventListener('submit', manejarEnvio);
    };
  }, [navigate]);

  return children;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <EnrutadorEnlaces>
        <Routes>
          <Route
            path="/"
            element={<Landing />}
          />
          <Route
            path="/ingresar"
            element={<IniciarSesion />}
          />
          <Route
            path="/registro"
            element={<Registro />}
          />
          <Route
            path="/recuperar-contrasena"
            element={<RecuperarContrasena />}
          />
          <Route
            path="/mi-cuenta"
            element={
              <Privado>
                <MiCuenta />
              </Privado>
            }
          />
          <Route
            path="/mensajes-acceso"
            element={<MensajesAcceso />}
          />
          <Route
            path="/acceso-denegado"
            element={<AccesoDenegado />}
          />
          <Route
            path="/no-encontrado"
            element={<PaginaNoEncontrada />}
          />
          <Route
            path="/mis-publicaciones"
            element={
              <Privado>
                <MisPublicaciones />
              </Privado>
            }
          />
          <Route
            path="/nuevo-aviso"
            element={
              <Privado>
                <NuevoAviso />
              </Privado>
            }
          />
          <Route
            path="/fotografias-aviso"
            element={
              <Privado>
                <FotografiasAviso />
              </Privado>
            }
          />
          <Route
            path="/catalogo"
            element={<Catalogo />}
          />
          <Route
            path="/aviso"
            element={<DetalleAviso />}
          />
          <Route
            path="/favoritos"
            element={
              <Privado>
                <Favoritos />
              </Privado>
            }
          />
          <Route
            path="/vendedor"
            element={<PerfilVendedor />}
          />
          <Route
            path="/ofertas"
            element={
              <Privado>
                <Ofertas />
              </Privado>
            }
          />
          <Route
            path="/ofertas/:id"
            element={
              <Privado>
                <DetalleOferta />
              </Privado>
            }
          />
          <Route
            path="/acuerdos"
            element={
              <Privado>
                <MisAcuerdos />
              </Privado>
            }
          />
          <Route
            path="/acuerdos/:id"
            element={
              <Privado>
                <DetalleAcuerdo />
              </Privado>
            }
          />
          <Route
            path="*"
            element={<PaginaNoEncontrada />}
          />
        </Routes>
      </EnrutadorEnlaces>
    </BrowserRouter>
  );
}
