import { useState } from 'react';
import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import { derivePath, getPublishedPages } from '../../config/navigation';

import portraitOne from '../../assets/img/foto-willi.webp';
import portraitTwo from '../../assets/img/foto-el-negro.webp';
import portraitThree from '../../assets/img/foto-oscar.webp';

import heroFallback from '../../assets/img/home-foto-ppal.jpg';
import heroAvif640 from '../../assets/img/hero/home-hero-640.avif';
import heroAvif960 from '../../assets/img/hero/home-hero-960.avif';
import heroAvif1280 from '../../assets/img/hero/home-hero-1280.avif';
import heroAvif1920 from '../../assets/img/hero/home-hero-1920.avif';
import heroWebp640 from '../../assets/img/hero/home-hero-640.webp';
import heroWebp960 from '../../assets/img/hero/home-hero-960.webp';
import heroWebp1280 from '../../assets/img/hero/home-hero-1280.webp';
import heroWebp1920 from '../../assets/img/hero/home-hero-1920.webp';

import playIcon from '../../assets/icons/nav-bar-play.svg';

import '../../styles/components/home/hero-styles.css';

// Zona central que revela el botón (en % del hero). Ajustala a gusto.
const REVEAL_ZONE = {
  xMin: 0.25,
  xMax: 0.75,
  yMin: 0.2,
  yMax: 0.8,
};

// Fondo del hero en cuatro anchos y dos formatos, generados desde home-foto-ppal.jpg con sharp-cli.
// El navegador elige el más chico que alcance según el ancho de pantalla; el JPG queda de respaldo.
const heroAvifSrcSet = [
  `${heroAvif640} 640w`,
  `${heroAvif960} 960w`,
  `${heroAvif1280} 1280w`,
  `${heroAvif1920} 1920w`,
].join(', ');

const heroWebpSrcSet = [
  `${heroWebp640} 640w`,
  `${heroWebp960} 960w`,
  `${heroWebp1280} 1280w`,
  `${heroWebp1920} 1920w`,
].join(', ');

const portraits = [
  {
    id: 'portrait-one',
    src: portraitOne,
    alt: 'Willi Argarañaz',
    text: 'WILLI ARGARAÑAZ',
    className: 'hero-portrait--one',
  },
  {
    id: 'portrait-two',
    src: portraitTwo,
    alt: 'El Negro Olivera',
    text: 'EL NEGRO OLIVERA',
    className: 'hero-portrait--two',
  },
  {
    id: 'portrait-three',
    src: portraitThree,
    alt: 'Oscar Aredes',
    text: 'OSCAR AREDES',
    className: 'hero-portrait--three',
  },
];

export default function Hero() {
  const [isPlayActive, setIsPlayActive] = useState(false); // hover/foco sobre el botón
  const [isZoneActive, setIsZoneActive] = useState(false); // mouse en el centro del hero

  const peliculaPage = getPublishedPages().find(
    (page) => page.id === 'la-pelicula',
  );

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const inside =
      x >= REVEAL_ZONE.xMin &&
      x <= REVEAL_ZONE.xMax &&
      y >= REVEAL_ZONE.yMin &&
      y <= REVEAL_ZONE.yMax;

    setIsZoneActive((prev) => (prev === inside ? prev : inside));
  };

  const handleMouseLeave = () => setIsZoneActive(false);

  const activate = () => setIsPlayActive(true);
  const deactivate = () => setIsPlayActive(false);

  const playClassName = `hero-play-button${isZoneActive || isPlayActive ? ' hero-play-button--visible' : ''
    }`;

  return (
    <section className="hero-content">
      <div
        className="hero-img-container"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <picture className="hero-background">
          <source type="image/avif" srcSet={heroAvifSrcSet} sizes="100vw" />
          <source type="image/webp" srcSet={heroWebpSrcSet} sizes="100vw" />
          <img
            src={heroFallback}
            alt=""
            width={1920}
            height={940}
            fetchPriority="high"
            decoding="async"
            className="hero-background-image"
          />
        </picture>

        <div className="hero-txt-container">
          <p className="hero-lado-a">[ Lado A ]</p>
          <h1 className="hero-title">
            Una cinta vuelve <span className="hero-title-agirar">a girar</span>
          </h1>
          <p className="hero-sub-title">Budge pregunta, seguirá preguntando</p>
        </div>
        {portraits.map((portrait) => (
          <figure
            key={portrait.id}
            className={`hero-portrait ${portrait.className}`}
          >
            <img
              src={portrait.src}
              alt={portrait.alt}
              className="hero-portrait-image"
            />
            <figcaption className="hero-portrait-caption">
              {portrait.text}
            </figcaption>
          </figure>
        ))}

        {/* Overlay: se activa con hover o foco del botón Play */}
        <div
          className={`hero-overlay${isPlayActive ? ' hero-overlay--active' : ''}`}
          aria-hidden="true"
        />

        {peliculaPage && (
          <Link
            to={derivePath(peliculaPage)}
            className={playClassName}
            aria-label="Ver la película"
            onMouseEnter={activate}
            onMouseLeave={deactivate}
            onFocus={activate}
            onBlur={deactivate}
          >
            <img src={playIcon} alt="" className="hero-play-icon" />
          </Link>
        )}
      </div>
    </section>
  );
}