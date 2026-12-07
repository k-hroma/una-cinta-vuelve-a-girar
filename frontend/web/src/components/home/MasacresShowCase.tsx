import { Link } from 'react-router';
import { derivePath, getPublishedPages } from '../../config/navigation';


import cuantasMasacres from '../../assets/img/foto-cuantas-masacres.jpg';
import cuantasMasacresAvif640 from '../../assets/img/masacres/cuantas-masacres-640.avif';
import cuantasMasacresAvif960 from '../../assets/img/masacres/cuantas-masacres-960.avif';
import cuantasMasacresAvif1440 from '../../assets/img/masacres/cuantas-masacres-1440.avif';
import cuantasMasacresWebp640 from '../../assets/img/masacres/cuantas-masacres-640.webp';
import cuantasMasacresWebp960 from '../../assets/img/masacres/cuantas-masacres-960.webp';
import cuantasMasacresWebp1440 from '../../assets/img/masacres/cuantas-masacres-1440.webp';
import cuantasMasacresRetrato from '../../assets/img/foto-willi-tratamiento.webp';

import '../../styles/components/home/masacres-showcase.css';


// Foto del panel izquierdo en tres anchos y dos formatos, generados desde foto-cuantas-masacres.jpg con sharp-cli.
const cuantasMasacresAvifSrcSet = [
  `${cuantasMasacresAvif640} 640w`,
  `${cuantasMasacresAvif960} 960w`,
  `${cuantasMasacresAvif1440} 1440w`,
].join(', ');

const cuantasMasacresWebpSrcSet = [
  `${cuantasMasacresWebp640} 640w`,
  `${cuantasMasacresWebp960} 960w`,
  `${cuantasMasacresWebp1440} 1440w`,
].join(', ');

// Desde 768px el panel ocupa la mitad de la ventana. En pantallas angostas mide unos 500px de alto
// y la foto se recorta a lo ancho, así que se muestra más grande que la ventana: pedimos hasta 600px.
const CUANTAS_MASACRES_SIZES = '(min-width: 768px) 50vw, 600px';

export default function MasacresShowCase() {
  const masacresNombrar = getPublishedPages().find(
    (page) => page.id === 'masacres-nombradas',
  );

  if (!masacresNombrar) return null;

  const masacresFilmar = getPublishedPages().find(
    (page) => page.id === 'masacres-filmadas',
  );

  if (!masacresFilmar) return null;

  return (
    <section className="masacres-showcase">
      {/* Panel izquierdo: foto de fondo + cuadrado amarillo */}
      <article className="masacres-showcase__panel masacres-showcase__panel--nombrar">
        <picture>
          <source
            type="image/avif"
            srcSet={cuantasMasacresAvifSrcSet}
            sizes={CUANTAS_MASACRES_SIZES}
          />
          <source
            type="image/webp"
            srcSet={cuantasMasacresWebpSrcSet}
            sizes={CUANTAS_MASACRES_SIZES}
          />
          <img
            src={cuantasMasacres}
            alt="foto de archivo"
            className="masacres-showcase__background"
            loading="lazy"
            decoding="async"
          />
        </picture>

        <div className="masacres-showcase__content">
          <div
            className="masacres-showcase__media masacres-showcase__media--placeholder"
            aria-hidden="true"
          />
          <h2 className="masacres-showcase__title_first">
            Cuántas masacres podemos nombrar
          </h2>
          <Link
            to={derivePath(masacresNombrar)} className="masacres-showcase__link">
            Ver +
          </Link>
        </div>
      </article>

      {/* Panel derecho: fondo amarillo + retrato */}
      <article className="masacres-showcase__panel masacres-showcase__panel--filmar">
        <div className="masacres-showcase__content">
          <img
            src={cuantasMasacresRetrato}
            alt="retrato Willi Argarañaz"
            className="masacres-showcase__media"
            loading="lazy"
            decoding="async"
          />
          <h2 className="masacres-showcase__title">
            Cuántas masacres podemos filmar
          </h2>
          <Link
            to={derivePath(masacresFilmar)} className="masacres-showcase__link">
            Ver +
          </Link>
        </div>
      </article>
    </section>
  );
}