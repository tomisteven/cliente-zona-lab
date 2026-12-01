import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { resolveMediaUrl } from '../../shared/api/http-client.js';
import { ArrowIcon, UploadIcon } from '../../shared/components/Icons.jsx';
import {
  EmptyState,
  ErrorState,
  InlineMessage,
  LoadingState,
} from '../../shared/components/PageStates.jsx';
import { getAdminGallery, updateAdminGallery } from './admin.api.js';

const INITIAL_STATE = { status: 'loading', items: [], error: null };

export default function AdminGalleryPage() {
  const [state, setState] = useState(INITIAL_STATE);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    setState(INITIAL_STATE);

    getAdminGallery({ signal: controller.signal })
      .then((response) => {
        setState({ status: 'success', items: response.items ?? [], error: null });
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

  function updateItem(fileName, field, value) {
    setState((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.fileName === fileName ? { ...item, [field]: value } : item,
      ),
    }));
    setSuccessMessage(null);
  }

  function moveItem(index, direction) {
    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= state.items.length) {
      return;
    }

    setState((current) => {
      const items = [...current.items];

      [items[index], items[nextIndex]] = [items[nextIndex], items[index]];

      return { ...current, items };
    });
    setSuccessMessage(null);
  }

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    setSuccessMessage(null);

    try {
      await updateAdminGallery(
        state.items.map((item) => ({
          fileName: item.fileName,
          alt: item.alt.trim(),
          caption: item.caption.trim(),
          hidden: item.hidden,
        })),
      );
      setSuccessMessage('La galería se guardó correctamente.');
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  }

  if (state.status === 'loading') {
    return <LoadingState label="Cargando galería…" />;
  }

  if (state.status === 'error') {
    return (
      <ErrorState
        title="No pudimos cargar la galería."
        message={state.error}
        onRetry={() => setAttempt((current) => current + 1)}
      />
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">Contenido</p>
          <h1>Galería</h1>
          <p>
            Editá los textos, ocultá fotos y ordená cómo aparecen en la galería pública. Las
            imágenes se suben desde la biblioteca.
          </p>
        </div>
        <div className="admin-page__actions">
          <Link className="button button--outline" to="/admin/biblioteca">
            <UploadIcon />
            Subir imágenes
          </Link>
        </div>
      </div>

      {saveError && <InlineMessage tone="error">{saveError}</InlineMessage>}
      {successMessage && <InlineMessage tone="success">{successMessage}</InlineMessage>}

      {state.items.length === 0 ? (
        <EmptyState
          title="No hay imágenes para la galería."
          message="Subí imágenes desde la biblioteca y van a aparecer acá automáticamente."
          action={
            <Link className="button button--dark" to="/admin/biblioteca">
              Ir a la biblioteca
            </Link>
          }
        />
      ) : (
        <>
          <div className="admin-gallery-editor">
            {state.items.map((item, index) => (
              <article
                className={`admin-gallery-editor__item ${item.hidden ? 'is-hidden' : ''}`}
                key={item.fileName}
              >
                <div className="admin-gallery-editor__preview">
                  <img src={resolveMediaUrl(item.url)} alt="" loading="lazy" />
                  {item.hidden && <span className="media-card__badge">Oculta</span>}
                </div>

                <div className="admin-gallery-editor__fields">
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor={`gallery-alt-${index}`}>Texto alternativo</label>
                      <input
                        id={`gallery-alt-${index}`}
                        type="text"
                        maxLength={200}
                        value={item.alt}
                        onChange={(event) => updateItem(item.fileName, 'alt', event.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor={`gallery-caption-${index}`}>Epígrafe</label>
                      <input
                        id={`gallery-caption-${index}`}
                        type="text"
                        maxLength={200}
                        placeholder="Ej.: Bolso para club de pádel"
                        value={item.caption}
                        onChange={(event) =>
                          updateItem(item.fileName, 'caption', event.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-gallery-editor__actions">
                    <label className="checkbox-field checkbox-field--compact">
                      <input
                        type="checkbox"
                        checked={item.hidden}
                        onChange={(event) =>
                          updateItem(item.fileName, 'hidden', event.target.checked)
                        }
                      />
                      <span>
                        <strong>Ocultar de la galería</strong>
                        <small>La imagen sigue disponible en la biblioteca.</small>
                      </span>
                    </label>

                    <div className="admin-gallery-editor__move">
                      <button
                        className="button button--outline button--compact"
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveItem(index, -1)}
                        aria-label={`Mover ${item.fileName} hacia arriba`}
                      >
                        ↑
                      </button>
                      <button
                        className="button button--outline button--compact"
                        type="button"
                        disabled={index === state.items.length - 1}
                        onClick={() => moveItem(index, 1)}
                        aria-label={`Mover ${item.fileName} hacia abajo`}
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="admin-form__actions">
            <span />
            <button
              className="button button--dark button--large"
              type="button"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Guardando…' : 'Guardar galería'}
              {!saving && <ArrowIcon />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
