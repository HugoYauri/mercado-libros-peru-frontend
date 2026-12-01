import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  avisos,
  cargarAvisos,
  cargarPerfilVendedor,
} from '../../assets/js/compartido/storage.js';
import { perfilPublico } from '../../assets/js/compartido/sesion.js';
import Marco from '../compartido/Marco.jsx';
import TarjetaAviso from '../compartido/TarjetaAviso.jsx';
import '../../assets/css/catalogo.css';

function fechaReciente(fecha) {
  if (!fecha) return 0;
  if (fecha.includes('/')) {
    const [dia, mes, anio] = fecha.split('/');
    return new Date(Number(anio), Number(mes) - 1, Number(dia)).getTime();
  }
  const resultado = new Date(fecha).getTime();
  return Number.isNaN(resultado) ? 0 : resultado;
}

export default function PerfilVendedor() {
  const [parametros] = useSearchParams();
  const correo = parametros.get('correo') || 'rosa.quispe@aloe.ulima.edu.pe';
  const [vendedor, setVendedor] = useState(() => perfilPublico(correo));
  const [acuerdosCerrados, setAcuerdosCerrados] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [noDisponible, setNoDisponible] = useState(false);
  const [filtro, setFiltro] = useState('Todos');
  const [productosCargados, setProductosCargados] = useState(avisos);
  const [errorCarga, setErrorCarga] = useState('');

  useEffect(() => {
    let vigente = true;
    async function cargar() {
      setCargando(true);
      setNoDisponible(false);
      setErrorCarga('');
      try {
        const [datosPerfil, productos] = await Promise.all([
          cargarPerfilVendedor(correo),
          cargarAvisos({ vendedor: correo, limite: 100 }),
        ]);
        if (!vigente) return;
        setVendedor(datosPerfil.vendedor);
        setAcuerdosCerrados(datosPerfil.acuerdosCerrados);
        setProductosCargados(productos);
      } catch (problema) {
        if (!vigente) return;
        if (problema.status === 404) {
          setNoDisponible(true);
        } else {
          setErrorCarga(problema.message);
        }
      } finally {
        if (vigente) setCargando(false);
      }
    }
    cargar();
    return () => {
      vigente = false;
    };
  }, [correo]);

  if (cargando) {
    return (
      <Marco
        catalogo
        titulo="Cargando perfil…"
      >
        <p role="status">Cargando información del vendedor…</p>
      </Marco>
    );
  }

  if (noDisponible || !vendedor || vendedor.bloqueado) {
    return (
      <Marco
        catalogo
        titulo="Perfil no disponible"
        descripcion="Este perfil no está disponible para consulta."
      >
        <a
          href="/catalogo"
          className="hu3-boton"
        >
          Volver al catálogo
        </a>
      </Marco>
    );
  }

  const productos = productosCargados
    .filter(
      (aviso) =>
        aviso.owner === correo && ['Publicado', 'Vendido'].includes(aviso.status),
    )
    .sort((a, b) => fechaReciente(b.published) - fechaReciente(a.published));
  const activos = productos.filter((aviso) => aviso.status === 'Publicado');
  const vendidos = productos.filter((aviso) => aviso.status === 'Vendido');
  const visibles =
    filtro === 'Activos' ? activos : filtro === 'Vendidos' ? vendidos : productos;
  const nombre = `${vendedor.nombres} ${vendedor.apellidos}`;
  const inicial =
    `${vendedor.nombres?.[0] || ''}${vendedor.apellidos?.[0] || ''}`.toUpperCase();

  return (
    <Marco
      catalogo
      sinTitulo
      migas={
        <>
          <a href="/catalogo">Catálogo</a>
          <span>›</span>
          <span>Perfil de {nombre}</span>
        </>
      }
    >
      <section className="hu3-perfil-cabecera">
        <div className="hu3-perfil-identidad">
          <span
            className="hu3-perfil-avatar"
            aria-hidden="true"
          >
            {inicial}
          </span>
          <div>
            <h1>{nombre}</h1>
            <p>
              {vendedor.carrera} · {vendedor.ciclo} ciclo
            </p>
            <p>Estudiante de la comunidad ULima</p>
          </div>
        </div>
        <div className="hu3-estadisticas-perfil">
          <div>
            <strong>{acuerdosCerrados}</strong>
            <span>acuerdos cerrados</span>
          </div>
          <div>
            <strong>{activos.length}</strong>
            <span>avisos activos</span>
          </div>
        </div>
      </section>

      <section className="hu3-seccion">
        <div className="hu3-seccion-cabecera">
          <h2>Avisos publicados</h2>
          <div
            className="hu3-pestanas"
            aria-label="Filtrar avisos del vendedor"
          >
            {[
              ['Todos', productos.length],
              ['Activos', activos.length],
              ['Vendidos', vendidos.length],
            ].map(([nombreFiltro, cantidad]) => (
              <button
                type="button"
                className="hu3-chip-pestana"
                aria-pressed={filtro === nombreFiltro}
                key={nombreFiltro}
                onClick={() => setFiltro(nombreFiltro)}
              >
                {nombreFiltro} · {cantidad}
              </button>
            ))}
          </div>
        </div>
        {visibles.length ? (
          <div className="hu3-rejilla-productos hu3-rejilla-perfil">
            {visibles.map((aviso) => (
              <TarjetaAviso
                key={aviso.id}
                aviso={aviso}
                variant="hu3"
              />
            ))}
          </div>
        ) : (
          <div className="hu3-estado-vacio hu3-perfil-sin-avisos">
            <h2>No hay avisos en esta sección</h2>
            <p>Las publicaciones del vendedor aparecerán aquí.</p>
          </div>
        )}
        {errorCarga && (
          <p
            className="hu3-mensaje-error"
            role="alert"
          >
            No se pudieron cargar las publicaciones: {errorCarga}
          </p>
        )}
      </section>
    </Marco>
  );
}
