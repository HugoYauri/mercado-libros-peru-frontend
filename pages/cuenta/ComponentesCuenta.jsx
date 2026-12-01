import { useEffect, useId, useState } from 'react';
import { obtenerCatalogoCuenta } from '../../assets/js/compartido/sesion.js';

// Carreras y puntos de encuentro desde la BD (GET /api/catalogos).
// Devuelve { carreras, puntosEncuentro, cargando, error }.
export function useCatalogoCuenta() {
  const [estado, setEstado] = useState({
    carreras: [],
    puntosEncuentro: [],
    cargando: true,
    error: '',
  });

  useEffect(() => {
    let vigente = true;
    obtenerCatalogoCuenta()
      .then((catalogo) => {
        if (vigente) setEstado({ ...catalogo, cargando: false, error: '' });
      })
      .catch((problema) => {
        if (vigente)
          setEstado((previo) => ({
            ...previo,
            cargando: false,
            error: problema.message,
          }));
      });
    return () => {
      vigente = false;
    };
  }, []);

  return estado;
}

export function CampoClave({
  etiqueta = 'Contraseña',
  name = 'clave',
  ayuda,
  error,
  correcta = false,
  ...opciones
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className="hu1-campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="hu1-clave">
        <input
          {...opciones}
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || ayuda ? id + '-ayuda' : undefined}
          className={correcta && !error ? 'hu1-correcto' : undefined}
        />
        <button
          type="button"
          disabled={opciones.disabled}
          onClick={() => setVisible(!visible)}
          aria-label={(visible ? 'Ocultar ' : 'Mostrar ') + etiqueta.toLowerCase()}
          aria-pressed={visible}
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
      {(error || ayuda) && (
        <p
          id={id + '-ayuda'}
          className={error ? 'hu1-error-campo' : correcta ? 'hu1-valido' : 'hu1-ayuda'}
        >
          {error || ayuda}
        </p>
      )}
    </div>
  );
}

export function AvisoCuenta({ children, tipo = 'error' }) {
  return (
    <div
      className={'hu1-aviso hu1-aviso-' + tipo}
      role={tipo === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}

export function CuentaCreada({ ejemplo = false }) {
  return (
    <div className="hu1-cuenta-creada">
      <span
        className="hu1-icono-exito"
        aria-hidden="true"
      >
        ✓
      </span>
      <h2>Cuenta creada</h2>
      <p>
        {ejemplo
          ? 'Ejemplo visual de la confirmación de registro.'
          : 'Tu cuenta quedó registrada. Ya puedes iniciar sesión con tu correo institucional.'}
      </p>
      <a
        className="hu1-boton hu1-ancho"
        href="/ingresar"
      >
        Ir a iniciar sesión
      </a>
      <p className="hu1-ayuda">
        La confirmación por correo estará disponible cuando se conecte el servicio de
        correo.
      </p>
    </div>
  );
}
