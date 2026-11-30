import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  usuarioActivo,
  guardarUsuario,
  cambiarClave,
  cerrarSesion,
  suscribirSesion,
} from '../../assets/js/compartido/sesion.js';
import { apiFetch } from '../../assets/js/compartido/api.js';
import MarcoCuenta from './MarcoCuenta.jsx';
import { AvisoCuenta, CampoClave, carreras } from './ComponentesCuenta.jsx';

export default function MiCuenta() {
  const [usuario, setUsuario] = useState(usuarioActivo);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [cambiandoClave, setCambiandoClave] = useState(false);
  const [metricas, setMetricas] = useState({ publicaciones: 0, acuerdos: 0, entregas: 0 });
  const [puntos, setPuntos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    return suscribirSesion((nuevo) => setUsuario(nuevo));
  }, []);

  // Cargar datos dinámicos desde la API (puntos de campus y actividad del usuario)
  useEffect(() => {
    let activo = true;

    async function cargarDatos() {
      try {
        const [catData, avisosData, acuerdosData] = await Promise.all([
          apiFetch('/api/catalogos').catch(() => ({ puntosEncuentro: [] })),
          apiFetch('/api/avisos/mis').catch(() => []),
          apiFetch('/api/acuerdos').catch(() => [])
        ]);

        if (!activo) return;
        if (catData?.puntosEncuentro) {
          setPuntos(catData.puntosEncuentro);
        }

        const misAvisos = Array.isArray(avisosData) ? avisosData : [];
        const misAcuerdos = Array.isArray(acuerdosData) ? acuerdosData : [];
        const cerrados = misAcuerdos.filter((a) => a.estado === 'Cerrado');
        const entregasMias = misAcuerdos.filter((a) =>
          a.confirmaciones?.includes(usuario?.correo)
        );

        setMetricas({
          publicaciones: misAvisos.filter((a) => a.status === 'Publicado').length,
          acuerdos: cerrados.length,
          entregas: entregasMias.length
        });
      } catch (err) {
        console.error('Error cargando actividad:', err);
      }
    }

    if (usuario) {
      cargarDatos();
    }
    return () => { activo = false; };
  }, [usuario]);

  if (!usuario) {
    return (
      <MarcoCuenta privado>
        <p className="hu1-intro">Cargando datos de la cuenta...</p>
      </MarcoCuenta>
    );
  }

  const nombre = usuario.nombres + ' ' + usuario.apellidos;

  async function guardar(event) {
    event.preventDefault();
    setGuardando(true);
    setError('');
    setMensaje('');
    try {
      const form = new FormData(event.currentTarget);
      const datos = Object.fromEntries(form.entries());
      const actualizado = await guardarUsuario(datos);
      setUsuario(actualizado);
      setMensaje('Datos personales guardados.');
    } catch (problema) {
      setError(problema.message);
    } finally {
      setGuardando(false);
    }
  }

  async function actualizarClave(event) {
    event.preventDefault();
    setCambiandoClave(true);
    setError('');
    setMensaje('');
    const form = event.currentTarget;
    const datos = new FormData(form);
    try {
      if (datos.get('nueva') !== datos.get('confirmar')) {
        throw new Error('Las contraseñas no coinciden.');
      }
      await cambiarClave(datos.get('actual'), datos.get('nueva'));
      form.reset();
      setMensaje('Contraseña actualizada correctamente.');
    } catch (problema) {
      setError(problema.message);
    } finally {
      setCambiandoClave(false);
    }
  }

  function salir() {
    cerrarSesion();
    navigate('/');
  }

  return (
    <MarcoCuenta privado>
      <div className="hu1-perfil-titulo">
        <h1>Mi cuenta</h1>
        <p>
          {nombre} · {usuario.carrera}, ciclo {usuario.ciclo}
        </p>
      </div>
      {mensaje && <AvisoCuenta tipo="exito">{mensaje}</AvisoCuenta>}
      {error && <AvisoCuenta>{error}</AvisoCuenta>}
      <div className="hu1-perfil-rejilla">
        <section className="hu1-panel">
          <h2>Datos personales</h2>
          <form
            className="hu1-formulario"
            onSubmit={guardar}
            key={JSON.stringify(usuario)}
            aria-busy={guardando}
          >
            <div className="hu1-campo">
              <label htmlFor="cuenta-nombres">Nombres</label>
              <input
                id="cuenta-nombres"
                name="nombres"
                defaultValue={usuario.nombres}
                autoComplete="given-name"
                required
                maxLength={60}
              />
            </div>
            <div className="hu1-campo">
              <label htmlFor="cuenta-apellidos">Apellidos</label>
              <input
                id="cuenta-apellidos"
                name="apellidos"
                defaultValue={usuario.apellidos}
                autoComplete="family-name"
                required
                maxLength={60}
              />
            </div>
            <div className="hu1-campo">
              <label htmlFor="cuenta-correo">Correo institucional</label>
              <input
                id="cuenta-correo"
                value={usuario.correo}
                readOnly
              />
              <p className="hu1-ayuda">No editable.</p>
            </div>
            <div className="hu1-campo">
              <label htmlFor="cuenta-telefono">Teléfono de contacto</label>
              <input
                id="cuenta-telefono"
                name="telefono"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={9}
                defaultValue={usuario.telefono}
              />
              <p className="hu1-ayuda">
                Se muestra a la contraparte en el detalle de tus acuerdos.
              </p>
            </div>
            <div
              className="hu1-dos-columnas hu1-formulario"
              style={{ marginTop: 0 }}
            >
              <div className="hu1-campo">
                <label htmlFor="cuenta-carrera">Carrera</label>
                <select
                  id="cuenta-carrera"
                  name="carrera"
                  defaultValue={usuario.carrera}
                  required
                >
                  {!carreras.includes(usuario.carrera) && (
                    <option>{usuario.carrera}</option>
                  )}
                  {carreras.map((carrera) => (
                    <option key={carrera}>{carrera}</option>
                  ))}
                </select>
              </div>
              <div className="hu1-campo">
                <label htmlFor="cuenta-ciclo">Ciclo</label>
                <input
                  id="cuenta-ciclo"
                  name="ciclo"
                  type="number"
                  min={1}
                  max={12}
                  defaultValue={usuario.ciclo}
                  required
                />
              </div>
            </div>
            <div className="hu1-acciones">
              <button
                className="hu1-boton"
                disabled={guardando}
              >
                {guardando ? 'Guardando…' : 'Guardar cambios'}
              </button>
              <button
                type="reset"
                className="hu1-enlace"
              >
                Descartar
              </button>
            </div>
          </form>
        </section>
        <section className="hu1-panel">
          <h2>Cambiar contraseña</h2>
          <form
            className="hu1-formulario"
            onSubmit={actualizarClave}
            aria-busy={cambiandoClave}
          >
            <CampoClave
              etiqueta="Contraseña actual"
              name="actual"
              autoComplete="current-password"
              required
            />
            <CampoClave
              etiqueta="Nueva contraseña"
              name="nueva"
              autoComplete="new-password"
              required
              minLength={8}
              ayuda="Mínimo 8 caracteres, una mayúscula y un número."
            />
            <CampoClave
              etiqueta="Confirmar nueva contraseña"
              name="confirmar"
              autoComplete="new-password"
              required
            />
            <button
              className="hu1-boton hu1-ancho"
              disabled={cambiandoClave}
            >
              {cambiandoClave ? 'Actualizando…' : 'Actualizar contraseña'}
            </button>
          </form>
          <div className="hu1-preferencias">
            <h2>Puntos de encuentro (Campus)</h2>
            <p className="hu1-ayuda">
              Obtenidos dinámicamente desde el backend.
            </p>
            <div className="hu1-puntos">
              {puntos.map((punto) => (
                <button
                  key={punto}
                  type="button"
                  disabled
                >
                  {punto}
                </button>
              ))}
            </div>
          </div>
        </section>
        <aside className="hu1-lateral">
          <section className="hu1-panel hu1-tarjeta-perfil">
            <div
              className="hu1-avatar-grande"
              aria-hidden="true"
            >
              {usuario.nombres[0]}
              {usuario.apellidos[0]}
            </div>
            <h3>{nombre}</h3>
            <p>
              {usuario.rol === 'administrador' ? 'Cuenta Administrador' : 'Estudiante'} · {metricas.acuerdos} acuerdos cerrados
            </p>
          </section>
          <section className="hu1-panel hu1-actividad">
            <h2>Mi actividad (Datos reales)</h2>
            <dl>
              <div>
                <dt>Avisos publicados</dt>
                <dd>{metricas.publicaciones}</dd>
              </div>
              <div>
                <dt>Acuerdos cerrados</dt>
                <dd>{metricas.acuerdos}</dd>
              </div>
              <div>
                <dt>Entregas confirmadas</dt>
                <dd>{metricas.entregas}</dd>
              </div>
            </dl>
            <div className="hu1-actividad-enlaces">
              <a
                className="hu1-enlace"
                href="/mis-publicaciones"
              >
                Publicaciones
              </a>
              <a
                className="hu1-enlace"
                href="/ofertas"
              >
                Ofertas
              </a>
              <a
                className="hu1-enlace"
                href="/acuerdos"
              >
                Acuerdos
              </a>
              <a
                className="hu1-enlace"
                href="/calificaciones"
              >
                Calificaciones
              </a>
            </div>
          </section>
          <section className="hu1-panel hu1-cerrar-sesion">
            <div>
              <h2>Cerrar sesión</h2>
              <p>Limpiar sesión de memoria</p>
            </div>
            <button onClick={salir}>Salir</button>
          </section>
        </aside>
      </div>
    </MarcoCuenta>
  );
}
