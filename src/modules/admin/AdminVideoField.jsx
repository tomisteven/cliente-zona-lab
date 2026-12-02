import { useState } from 'react';

import { resolveMediaUrl } from '../../shared/api/http-client.js';
import { UploadIcon } from '../../shared/components/Icons.jsx';
import {
  MAX_VIDEO_FILE_MB,
  VIDEO_FILE_ACCEPT,
  validateVideoFile,
} from '../../shared/utils/files.js';
import { uploadAdminVideo } from './admin.api.js';

export default function AdminVideoField({ id, label, value, hint, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  async function handleFileChange(event) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';

    if (!file) {
      return;
    }

    const validationMessage = validateVideoFile(file);

    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      const result = await uploadAdminVideo(file, { onProgress: setProgress });

      onChange(result);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  return (
    <div className="admin-image-field admin-video-field">
      <div className="admin-image-field__heading">
        <span>{label}</span>
        {value && (
          <button
            className="text-button text-button--danger"
            type="button"
            onClick={() => onChange({ url: '', publicId: '' })}
            disabled={uploading}
          >
            Quitar video
          </button>
        )}
      </div>

      <div className={`admin-image-field__body ${value ? 'has-image' : ''}`}>
        {value ? (
          <video
            className="admin-video-field__preview"
            src={resolveMediaUrl(value)}
            controls
            muted
            playsInline
            preload="metadata"
          />
        ) : (
          <span className="admin-image-field__placeholder" aria-hidden="true">
            VIDEO
          </span>
        )}

        <div>
          <div className="admin-image-field__buttons">
            <label className="button button--outline button--compact" htmlFor={id}>
              <UploadIcon />
              {uploading ? `Subiendo ${progress}%` : value ? 'Cambiar video' : 'Subir video'}
            </label>
          </div>
          <input
            id={id}
            className="file-input"
            type="file"
            accept={VIDEO_FILE_ACCEPT}
            onChange={handleFileChange}
            disabled={uploading}
          />
          <p className="field-hint">{hint ?? `MP4, WEBM o MOV · hasta ${MAX_VIDEO_FILE_MB} MB.`}</p>

          {uploading && (
            <div
              className="admin-video-field__progress"
              role="progressbar"
              aria-label="Progreso de subida del video"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      </div>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
