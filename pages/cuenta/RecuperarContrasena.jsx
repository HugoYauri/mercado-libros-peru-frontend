import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  solicitarRecuperacion,
  validarRecuperacion,
  recuperarClave,
  claveValida,
} from '../../assets/js/compartido/sesion.js';
import MarcoCuenta from './MarcoCuenta.jsx';
import { AvisoCuenta, CampoClave } from './ComponentesCuenta.jsx';

// HU1 — Recuperación de contraseña conectada al backend.
// Paso 1: POST /api/auth/recuperaciones          (pide el enlace)
// Paso 2: se muestra el enlace (modo demo, sin correo real)
// Paso 3: GET  /api/auth/recuperaciones/:token   (revisa que siga vigente)
//         PUT  /api/auth/recuperaciones/:token   (guarda la nueva contraseña)
// Paso 4: confirmación
export default function RecuperarContrasena() {
  const [parametros] = useSearchParams();
  const navigate = useNavigate();
  const token = parametros.get('token') || '';

  const [paso, setPaso] = useState(token ? 3 : 1);
  const [correo, setCorreo] = useState('');
  const [tokenDemo, setTokenDemo] = useState('');
  const [minutos, setMinutos] = useState(15);
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [enlaceInvalido, setEnlaceInvalido] = useState('');
  const [validando, setValidando] = useState(!!token);
  const [enviando, setEnviando] = useState(false);

  // Si la URL trae ?token=..., se valida contra el backend antes de mostrar el formulario.
  useEffect(() => {
    if (!token) {
      setPaso(1);
      setValidando(false);
      return;
    }
    let vigente = true;
    setPaso(3);
    setValidando(true);
    setEnlaceInvalido('');
    validarRecuperacion(token)
      .catch((problema) => {
        if (vigente) setEnlaceInvalido(problema.message);
      })
      .finally(() => {
        if (vigente) setValidando(false);
      });
    return () => {
      vigente = false;
    };
  }, [token]);

  async function enviar(event) {
    event.preventDefault();
    setError('');
    if (!/^[^\s@]+@aloe\.ulima\.edu\.pe$/i.test(correo.trim())) {
      setError('El correo debe terminar en @aloe.ulima.edu.pe.');
      return;
    }
    setEnviando(true);
    try {
      const respuesta = await solicitarRecuperacion(correo);
      setTokenDemo(respuesta.tokenDemo || '');
      setMinutos(respuesta.minutos || 15);
      setPaso(2);
    } catch (problema) {
      setError(problema.message);
    } finally {
      setEnviando(false);
    }
  }

  async function cambiar(event) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    setError('');
    if (!claveValida(clave)) {
      setError('La contraseña requiere 8 caracteres, una mayúscula y un número.');
      return;
    }
    if (clave !== datos.get('confirmar')) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setEnviando(true);
    try {
      await recuperarClave(token, clave);
      setClave('');
      setPaso(4);
    } catch (problema) {
      setError(problema.message);
    } finally {
      setEnviando(false);
    }
  }

  function volverAEmpezar() {
    setError('');
    setTokenDemo('');
    setEnlaceInvalido('');
    navigate('/recuperar-contrasena');
    setPaso(1);
  }

  return (
    <MarcoCuenta clase="hu1-centrado">
      <div className="hu1-recuperacion">
        <ol
          className="hu1-pasos"
          aria-label="Pasos de recuperación"
        >
          {['Correo', 'Enlace', 'Nueva contraseña'].map((nombre, i) => (
            <li
              key={nombre}
              aria-current={Math.min(paso, 3) === i + 1 ? 'step' : undefined}
            >
              Paso {i + 1} · {nombre}
            </li>
          ))}
        </ol>

        {paso === 1 && (
          <section className="hu1-panel">
            <h1>Ingresa tu correo institucional</h1>
            <p className="hu1-intro">
              Genera un enlace para crear una nueva contraseña. El enlace vence en{' '}
              {minutos} minutos y solo se puede usar una vez.
            </p>
            <form
              className="hu1-formulario"
              onSubmit={enviar}
              noValidate
            >
              <div className="hu1-campo">
                <label htmlFor="correo-recuperacion">Correo institucional</label>
                <input
                  id="correo-recuperacion"
                  name="correo"
                  type="email"
                  autoComplete="email"
                  value={correo}
                  onChange={(event) => setCorreo(event.target.value)}
                  required
                  aria-invalid={error ? true : undefined}
                  placeholder="tu.correo@aloe.ulima.edu.pe"
                />
              </div>
              {error && <AvisoCuenta>{error}</AvisoCuenta>}
              <div
                className="hu1-acciones"
                style={{ justifyContent: 'space-between' }}
              >
                <Link
                  className="hu1-enlace"
                  to="/ingresar"
                >
                  Volver al inicio de sesión
                </Link>
                <button
                  className="hu1-boton"
                  disabled={enviando}
                >
                  {enviando ? 'Generando…' : 'Solicitar enlace'}
                </button>
              </div>
            </form>
          </section>
        )}

        {paso === 2 && (
          <section
            className="hu1-panel"
            aria-live="polite"
          >
            <span
              className="hu1-icono-correo"
              aria-hidden="true"
            >
              ✉
            </span>
            <h1>Revisa tu solicitud</h1>
            <p className="hu1-intro">
              Si <strong>{correo.trim().toLowerCase()}</strong> está registrado, se generó
              un enlace de recuperación.
            </p>
            <AvisoCuenta tipo="info">
              El enlace vence en {minutos} minutos y solo se usa una vez. Si pides otro,
              el anterior deja de funcionar.
            </AvisoCuenta>
            {tokenDemo ? (
              <Link
                className="hu1-boton"
                to={`/recuperar-contrasena?token=${tokenDemo}`}
              >
                Abrir enlace de demostración
              </Link>
            ) : (
              <p className="hu1-ayuda">
                No se generó un enlace de demostración. Verifica que el correo sea el de
                tu cuenta.
              </p>
            )}
            <div className="hu1-acciones">
              <button
                className="hu1-enlace"
                onClick={volverAEmpezar}
              >
                Volver a solicitar un enlace
              </button>
            </div>
          </section>
        )}

        {paso === 3 && validando && (
          <section
            className="hu1-panel"
            aria-busy="true"
          >
            <p className="hu1-intro">Verificando el enlace…</p>
          </section>
        )}

        {paso === 3 && !validando && enlaceInvalido && (
          <section
            className="hu1-panel"
            aria-live="polite"
          >
            <h1>No se puede usar este enlace</h1>
            <AvisoCuenta>{enlaceInvalido}</AvisoCuenta>
            <button
              className="hu1-boton"
              onClick={volverAEmpezar}
            >
              Solicitar un enlace nuevo
            </button>
          </section>
        )}

        {paso === 3 && !validando && !enlaceInvalido && (
          <section className="hu1-panel">
            <h1>Crea tu nueva contraseña</h1>
            <form
              className="hu1-formulario"
              onSubmit={cambiar}
              aria-busy={enviando}
            >
              <div>
                <CampoClave
                  etiqueta="Nueva contraseña"
                  autoComplete="new-password"
                  value={clave}
                  onChange={(event) => setClave(event.target.value)}
                  required
                  minLength={8}
                  ayuda="Mínimo 8 caracteres, con una mayúscula y un número."
                  correcta={claveValida(clave)}
                />
                <div
                  className="hu1-fuerza"
                  aria-label={
                    claveValida(clave)
                      ? 'La contraseña cumple los requisitos'
                      : 'La contraseña todavía no cumple los requisitos'
                  }
                >
                  {[clave.length >= 8, /[A-Z]/.test(clave), /[0-9]/.test(clave)].map(
                    (cumple, i) => (
                      <span
                        key={i}
                        className={cumple ? 'hu1-fuerza-activa' : ''}
                      />
                    ),
                  )}
                </div>
              </div>
              <CampoClave
                etiqueta="Confirmar contraseña"
                name="confirmar"
                autoComplete="new-password"
                required
              />
              {error && <AvisoCuenta>{error}</AvisoCuenta>}
              <button
                className="hu1-boton hu1-ancho"
                disabled={enviando}
              >
                {enviando ? 'Guardando…' : 'Guardar contraseña'}
              </button>
            </form>
          </section>
        )}

        {paso === 4 && (
          <section
            className="hu1-panel hu1-cuenta-creada"
            aria-live="polite"
          >
            <span
              className="hu1-icono-exito"
              aria-hidden="true"
            >
              ✓
            </span>
            <h1>Contraseña actualizada</h1>
            <p>Ya puedes iniciar sesión con tu nueva contraseña.</p>
            <Link
              className="hu1-boton"
              to="/ingresar"
            >
              Ir a iniciar sesión
            </Link>
          </section>
        )}

        <p className="hu1-recuperacion-pie">
          Demostración: el proyecto no envía correos, por eso el enlace se muestra en esta
          pantalla.
        </p>
        <p className="hu1-recuperacion-pie">
          Ayuda:{' '}
          <a
            className="hu1-enlace"
            href="mailto:tablon@ulima.edu.pe"
          >
            tablon@ulima.edu.pe
          </a>
        </p>
      </div>
    </MarcoCuenta>
  );
}
