import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { uploadAdminVideo } from './admin.api.js';
import AdminVideoField from './AdminVideoField.jsx';

vi.mock('./admin.api.js', () => ({
  uploadAdminVideo: vi.fn(),
}));

function buildVideoFile() {
  return new File(['contenido'], 'hero.mp4', { type: 'video/mp4' });
}

describe('AdminVideoField', () => {
  it('sube el video y devuelve la URL y el identificador', async () => {
    uploadAdminVideo.mockResolvedValue({
      url: 'https://res.cloudinary.com/demo/video/upload/q_auto:best,f_mp4/zona-lab/media/hero.mp4',
      publicId: 'zona-lab/media/hero',
    });
    const onChange = vi.fn();

    render(<AdminVideoField id="video-test" label="Video para escritorio" onChange={onChange} />);

    fireEvent.change(screen.getByLabelText(/Subir video/i), {
      target: { files: [buildVideoFile()] },
    });

    await waitFor(() => {
      expect(uploadAdminVideo).toHaveBeenCalledTimes(1);
    });
    expect(onChange).toHaveBeenCalledWith({
      url: 'https://res.cloudinary.com/demo/video/upload/q_auto:best,f_mp4/zona-lab/media/hero.mp4',
      publicId: 'zona-lab/media/hero',
    });
  });

  it('permite quitar el video cargado', () => {
    const onChange = vi.fn();

    render(
      <AdminVideoField
        id="video-test"
        label="Video para escritorio"
        value="https://res.cloudinary.com/demo/video/upload/q_auto:best,f_mp4/zona-lab/media/hero.mp4"
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Quitar video/i }));

    expect(onChange).toHaveBeenCalledWith({ url: '', publicId: '' });
  });

  it('rechaza archivos que no son video', async () => {
    const onChange = vi.fn();

    render(<AdminVideoField id="video-test" label="Video para escritorio" onChange={onChange} />);

    fireEvent.change(screen.getByLabelText(/Subir video/i), {
      target: { files: [new File(['x'], 'nota.pdf', { type: 'application/pdf' })] },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(/MP4, WEBM o MOV/i);
    expect(uploadAdminVideo).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });
});
