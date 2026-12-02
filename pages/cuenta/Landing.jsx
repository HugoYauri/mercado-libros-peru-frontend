import { useEffect, useState } from 'react';
import {
  avisos,
  cargarAvisos,
  obtenerCatalogos,
} from '../../assets/js/compartido/storage.js';
import MarcoCuenta from './MarcoCuenta.jsx';
import TarjetaAviso from '../compartido/TarjetaAviso.jsx';
import { dinero } from '../compartido/Marco.jsx';

// Ícono decorativo según el nombre de la categoría (las categorías vienen del API)
const ICONOS_CATEGORIA = [
  ['libro', '📚'],
  ['calculadora', '🧮'],
  ['dibujo', '📐'],
  ['apunte', '📝'],
  ['laptop', '💻'],
  ['uniforme', '🥼'],
  ['mandil', '🥼'],
  ['laboratorio', '🧪'],
];

function iconoCategoria(nombre) {
  const texto = nombre.toLowerCase();
  return ICONOS_CATEGORIA.find(([clave]) => texto.includes(clave))?.[1] ?? '🏷️';
}

export default function Landing() {
  const [avisosIniciales, setAvisosIniciales] = useState(avisos);
  const [errorCarga, setErrorCarga] = useState('');
  const [categorias, setCategorias] = useState([]);
  const publicados = avisosIniciales.filter((aviso) => aviso.status === 'Publicado');

  // Avisos y categorías obtenidos desde la API.
  useEffect(() => {
    let vigente = true;
    cargarAvisos({ limite: 100 })
      .then((avisosCargados) => {
        if (vigente) setAvisosIniciales(avisosCargados);
      })
      .catch((problema) => {
        if (vigente) setErrorCarga(problema.message);
      });
    obtenerCatalogos()
      .then((catalogos) => {
        if (vigente) setCategorias(catalogos.categorias || []);
      })
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, []);
  const precios = publicados.map((aviso) => Number(aviso.price)).sort((a, b) => a - b);
  const mitad = Math.floor(precios.length / 2);
  let mediana = 0;
  if (precios.length > 0) {
    mediana = precios[mitad];
    if (precios.length % 2 === 0) {
      mediana = (precios[mitad - 1] + precios[mitad]) / 2;
    }
  }

  return (
    <MarcoCuenta>
      <section className="hu1-hero">
        <div className="hu1-hero-interior">
          <div>
            <h1>Lo que a un compañero le sobra, a ti te sirve este ciclo</h1>
            <p className="hu1-intro">
              Libros, calculadoras e instrumentos de segunda mano publicados por
              estudiantes de la Universidad de Lima. Oferta, acuerda y recoge dentro del
              campus.
            </p>
            <form
              className="hu1-busqueda"
              action="/catalogo"
            >
              <input
                name="q"
                aria-label="¿Qué estás buscando?"
                placeholder="¿Qué estás buscando? Ej. Stewart Cálculo"
              />
              <button className="hu1-boton">Buscar</button>
            </form>
            <div className="hu1-metricas">
              <div>
                <strong>{publicados.length}</strong>
                <span>avisos activos</span>
              </div>
              <div>
                <strong>{precios.length ? dinero(mediana) : '—'}</strong>
                <span>precio mediano</span>
              </div>
              <div>
                <strong>{categorias.length || '—'}</strong>
                <span>categorías académicas</span>
              </div>
            </div>
          </div>
          <img
            className="hu1-foto-real hu1-hero-foto"
            src="https://img.magnific.com/foto-gratis/mujer-adulta-nina-biblioteca_23-2148464416.jpg?semt=ais_hybrid&w=740&q=80"
            alt="Estudiantes con libros en una biblioteca"
          />
        </div>
      </section>
      <div className="hu1-inicio-interior">
        <section aria-labelledby="categorias-inicio">
          <h2
            id="categorias-inicio"
            className="hu1-sobretitulo"
          >
            Categorías destacadas
          </h2>
          <div className="hu1-categorias">
            {categorias.map((categoria) => (
              <a
                key={categoria}
                href={'/catalogo?categoria=' + encodeURIComponent(categoria)}
              >
                <span aria-hidden="true">{iconoCategoria(categoria)}</span>
                {categoria}
              </a>
            ))}
          </div>
        </section>
        <section
          id="avisos"
          className="hu1-recientes"
          aria-labelledby="avisos-inicio"
        >
          <div className="hu1-fila-titulo">
            <h2 id="avisos-inicio">Avisos recientes</h2>
            <a
              className="hu1-enlace"
              href="/catalogo"
            >
              Ver todo el catálogo →
            </a>
          </div>
          <div className="hu1-avisos">
            {publicados.slice(0, 4).map((aviso) => (
              <TarjetaAviso
                key={aviso.id}
                aviso={aviso}
              />
            ))}
          </div>
          {!publicados.length && (
            <p className="hu1-panel hu1-ayuda">
              {errorCarga
                ? `No se pudieron cargar los avisos: ${errorCarga}`
                : 'Todavía no hay avisos publicados.'}
            </p>
          )}
        </section>
        <section
          id="como-funciona"
          className="hu1-como"
          aria-label="Cómo funciona"
        >
          <article>
            <span>1</span>
            <div>
              <h2>Publica tu aviso</h2>
              <p>Sube fotografías, indica el estado del producto y tu precio pedido.</p>
            </div>
          </article>
          <article>
            <span>2</span>
            <div>
              <h2>Recibe y negocia ofertas</h2>
              <p>Acepta, rechaza o contraoferta desde el hilo de negociación.</p>
            </div>
          </article>
          <article>
            <span>3</span>
            <div>
              <h2>Coordinen la entrega</h2>
              <p>Elijan punto y horario en el campus y confirmen la entrega.</p>
            </div>
          </article>
        </section>
        <details
          id="normas"
          className="hu1-normas"
        >
          <summary>Normas del tablón</summary>
          <p>
            Publica información veraz y fotografías del material. Mantén un trato
            respetuoso, acuerda la entrega en un lugar público del campus y confirma solo
            cuando el intercambio haya terminado.
          </p>
          <p>
            Ayuda:{' '}
            <a
              className="hu1-enlace"
              href="mailto:tablon@ulima.edu.pe"
            >
              tablon@ulima.edu.pe
            </a>
          </p>
        </details>
      </div>
    </MarcoCuenta>
  );
}
