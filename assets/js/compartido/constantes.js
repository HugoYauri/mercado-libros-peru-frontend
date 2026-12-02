// URL base del backend. Se configura en el archivo `.env` (VITE_API_URL).
// Sigue el mismo patrón que el profesor en EE2/constants.js
export const API_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:3000';

// El API devuelve esta ruta cuando un aviso no tiene fotografía. No es una foto real:
// en su lugar se muestra el fondo de "sin foto" (y en GitHub Pages esta ruta no existe).
export const FOTO_GENERICA = '/imagenes/libro.svg';

// Texto en minúsculas y sin tildes, para que "calculo" encuentre "Cálculo".
export function sinTildes(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function fotosReales(fotos) {
  return (Array.isArray(fotos) ? fotos : []).filter(
    (url) => url && url !== FOTO_GENERICA,
  );
}

export function portadaAviso(aviso) {
  const imagen = aviso?.imagen === FOTO_GENERICA ? '' : aviso?.imagen;
  return fotosReales(aviso?.fotos)[0] || imagen || '';
}
