import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { resolveMediaUrl } from '../../shared/api/http-client.js';
import { ArrowIcon, CloseIcon, WhatsAppIcon } from '../../shared/components/Icons.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../shared/components/PageStates.jsx';
import { usePageMeta } from '../../shared/hooks/usePageMeta.js';
import { absoluteMediaUrl, getSiteUrl } from '../../shared/seo/urls.js';
import { buildWhatsAppUrl } from '../../shared/utils/whatsapp.js';
import { useSiteSettings } from '../site-settings/site-settings.context.js';
import { listGalleryImages } from './gallery.api.js';

const INITIAL_STATE = { status: 'loading', items: [], error: null };

export default function GalleryPage() {
  const settings = useSiteSettings();
  const [state, setState] = useState(INITIAL_STATE);
  const [attempt, setAttempt] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hola Zona Lab, vi la galería y quiero cotizar un trabajo similar.',
  );
  const siteUrl = getSiteUrl();
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ImageGallery',
      name: 'Trabajos de Zona Lab',
      description:
        'Galería de bolsos, mochilas, neceseres y accesorios personalizados producidos por Zona Lab.',
      url: `${siteUrl}/galeria`,
      image: state.items.map((item) => absoluteMediaUrl(item.url)),
    }),
    [siteUrl, state.items],
  );

  usePageMeta(
    'Galería de trabajos personalizados',
    'Conocé los bolsos, mochilas, neceseres y accesorios personalizados que producimos para marcas, clubes y empresas.',
    {
      path: '/galeria',
      image: state.items[0] ? absoluteMediaUrl(state.items[0].url) : undefined,
      jsonLd,
    },
  );

  useEffect(() => {
    const controller = new AbortController();

    setState(INITIAL_STATE);

    listGalleryImages({ signal: controller.signal })
      .then((response) => {
        setState({
          status: 'success',
          items: response.items ?? [],
          error: null,
        });
      })
      .catch((error) => {
        if (error?.name === 'AbortError') {
          return;
        }

        setState({ status: 'error', items: [], error: error.message });
      });

    return () => {
      controller.abort();
    };
  }, [attempt]);

  useEffect(() => {
    if (activeIndex === null) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      }

      if (event.key === 'ArrowLeft') {
        setActiveIndex((current) =>
          current === null ? current : (current - 1 + state.items.length) % state.items.length,
        );
      }

      if (event.key === 'ArrowRight') {
        setActiveIndex((current) =>
          current === null ? current : (current + 1) % state.items.length,
        );
      }
    }

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, state.items]);

  if (state.status === 'loading') {
    return (
      <div className="container page">
        <LoadingState label="Cargando galería…" />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="container page">
        <ErrorState
          title="No pudimos cargar la galería."
          message={state.error}
          onRetry={() => setAttempt((current) => current + 1)}
        />
      </div>
    );
  }

  if (state.items.length === 0) {
    return (
      <div className="container page">
        <EmptyState
          title="Todavía no hay trabajos publicados."
          message="Estamos preparando la galería. Mientras tanto, podés ver el catálogo."
          action={
            <Link className="button button--dark" to="/catalogo">
              Ver catálogo
            </Link>
          }
        />
      </div>
    );
  }

  const activeItem = activeIndex === null ? null : state.items[activeIndex];

  return (
    <div className="page gallery-page">
      <section className="page-hero page-hero--gallery">
        <div className="container gallery-hero">
          <div>
            <p className="eyebrow eyebrow--accent">Trabajos reales</p>
            <h1>Ideas que se convierten en piezas únicas.</h1>
            <p>
              Una selección de bolsos, mochilas, neceseres y accesorios que producimos para marcas,
              clubes y proyectos. Tocá una imagen para verla en detalle.
            </p>
          </div>
          <div className="gallery-hero__meta" aria-label="Resumen de la galería">
            <strong>{state.items.length}</strong>
            <span>trabajos publicados</span>
            <small>Producción propia · Personalización con tu identidad</small>
          </div>
        </div>
      </section>

      <section className="section section--compact">
        <div className="container">
          <div className="gallery-grid">
            {state.items.map((item, index) => (
              <figure className="gallery-card" key={item.id} style={{ '--gallery-index': index }}>
                <button
                  className="gallery-card__button"
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Ampliar ${item.caption || item.alt}`}
                >
                  <img
                    src={resolveMediaUrl(item.url)}
                    alt={item.alt}
                    width={item.width ?? 1200}
                    height={item.height ?? 900}
                    loading={index < 3 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                  <span className="gallery-card__overlay" aria-hidden="true">
                    <span>Ver trabajo</span>
                    <ArrowIcon />
                  </span>
                </button>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--compact">
        <div className="container">
          <div className="gallery-cta">
            <div>
              <p className="eyebrow">¿Tenés una idea?</p>
              <h2>Hagamos tu próxima pieza.</h2>
              <p>
                Contanos qué necesitás y te armamos una propuesta con cantidades, materiales y
                tiempos.
              </p>
            </div>
            <div className="gallery-cta__actions">
              <Link className="button button--dark" to="/personalizar">
                Cotizar un pedido
              </Link>
              {whatsappUrl && (
                <a
                  className="button button--outline"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsAppIcon />
                  Escribir por WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {activeItem && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Vista ampliada del trabajo"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setActiveIndex(null);
            }
          }}
        >
          <button
            className="gallery-lightbox__close"
            type="button"
            aria-label="Cerrar vista ampliada"
            onClick={() => setActiveIndex(null)}
            autoFocus
          >
            <CloseIcon />
          </button>

          <button
            className="gallery-lightbox__nav gallery-lightbox__nav--prev"
            type="button"
            aria-label="Trabajo anterior"
            onClick={() =>
              setActiveIndex((current) =>
                current === null
                  ? current
                  : (current - 1 + state.items.length) % state.items.length,
              )
            }
          >
            ←
          </button>

          <figure className="gallery-lightbox__figure">
            <img src={resolveMediaUrl(activeItem.url)} alt={activeItem.alt} />
            <figcaption>{activeItem.caption || activeItem.alt}</figcaption>
          </figure>

          <button
            className="gallery-lightbox__nav gallery-lightbox__nav--next"
            type="button"
            aria-label="Trabajo siguiente"
            onClick={() =>
              setActiveIndex((current) =>
                current === null ? current : (current + 1) % state.items.length,
              )
            }
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
