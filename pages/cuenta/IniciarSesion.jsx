import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { iniciarSesion } from '../../assets/js/compartido/sesion.js';
import MarcoCuenta from './MarcoCuenta.jsx';
import { AvisoCuenta, CampoClave } from './ComponentesCuenta.jsx';

export default function IniciarSesion() {
  const [error, setError] = useState('');
  const [ingresando, setIngresando] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  async function ingresar(event) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    setError('');
    setIngresando(true);
    try {
      await iniciarSesion(datos.get('correo'), datos.get('clave'));
      const destino = new URLSearchParams(location.search).get('returnTo');
      let ruta = '/mi-cuenta';
      if (destino && destino.startsWith('/') && !destino.startsWith('//')) {
        ruta = destino;
      }
      navigate(ruta);
    } catch (problema) {
      setError(problema.message);
    } finally {
      setIngresando(false);
    }
  }

  return (
    <MarcoCuenta>
      <div className="hu1-login">
        <section
          className="hu1-testimonio"
          aria-label="Testimonio"
        >
          <img
            className="hu1-foto-real hu1-foto-campus"
            src="https://www.sasaki.com/wp-content/uploads/2023/06/76389_03U_N199_website-1800x1200.jpg"
            alt="Estudiantes en el patio de un campus universitario"
          />
          <blockquote>
            «Vendí mis libros de Cálculo en tres días y compré los de Física del ciclo
            siguiente.»
          </blockquote>
          <p>Rosa María Quispe Ríos · Administración</p>
        </section>
        <section className="hu1-login-derecha">
          <div className="hu1-login-formulario">
            <h1>Iniciar sesión</h1>
            <p className="hu1-intro">
              Usa tu correo institucional @aloe.ulima.edu.pe para ofertar, publicar y
              coordinar entregas.
            </p>
            {error && (
              <AvisoCuenta>
                <strong>No pudimos ingresar.</strong> {error}
              </AvisoCuenta>
            )}
            <form
              className="hu1-formulario"
              onSubmit={ingresar}
              aria-busy={ingresando}
            >
              <div className="hu1-campo">
                <label htmlFor="correo-login">Correo institucional</label>
                <input
                  id="correo-login"
                  name="correo"
                  type="email"
                  autoComplete="username"
                  placeholder="tu.correo@aloe.ulima.edu.pe"
                  required
                  disabled={ingresando}
                />
              </div>
              <CampoClave
                autoComplete="current-password"
                required
                disabled={ingresando}
              />
              <div className="hu1-login-opciones">
                <span className="hu1-ayuda">Sesión activa hasta cerrar la pestaña</span>
                <a
                  className="hu1-enlace"
                  href="/recuperar-contrasena"
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <button
                className="hu1-boton hu1-ancho"
                disabled={ingresando}
              >
                {ingresando ? 'Verificando…' : 'Ingresar'}
              </button>
            </form>
            <p className="hu1-login-pie">
              ¿No tienes cuenta?{' '}
              <a
                className="hu1-enlace"
                href="/registro"
              >
                Crear cuenta
              </a>
            </p>
            <details className="hu1-demo">
              <summary>Cuentas reales para probar el avance</summary>
              <p>Rosa: rosa.quispe@aloe.ulima.edu.pe / Rosa2026!</p>
              <p>Diego: diego.salazar@aloe.ulima.edu.pe / Diego2026!</p>
              <p>Luis: demo@aloe.ulima.edu.pe / Demo2026!</p>
              <p>Autenticadas contra PostgreSQL vía Node + Express API.</p>
            </details>
          </div>
        </section>
      </div>
    </MarcoCuenta>
  );
}
