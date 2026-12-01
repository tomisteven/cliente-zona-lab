import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AdminGalleryPage from './AdminGalleryPage.jsx';
import { getAdminGallery, updateAdminGallery } from './admin.api.js';

vi.mock('./admin.api.js', () => ({
  getAdminGallery: vi.fn(),
  updateAdminGallery: vi.fn(),
}));

const ITEMS = [
  {
    id: 'uno.jpg',
    fileName: 'uno.jpg',
    url: '/uploads/media/uno.jpg',
    alt: 'Uno',
    caption: 'Primer trabajo',
    hidden: false,
    order: 0,
  },
  {
    id: 'dos.jpg',
    fileName: 'dos.jpg',
    url: '/uploads/media/dos.jpg',
    alt: 'Dos',
    caption: 'Segundo trabajo',
    hidden: false,
    order: 1,
  },
];

describe('AdminGalleryPage', () => {
  beforeEach(() => {
    getAdminGallery.mockResolvedValue({ items: ITEMS });
    updateAdminGallery.mockResolvedValue({ saved: 2 });
  });

  it('edita textos, oculta y reordena antes de guardar', async () => {
    render(
      <MemoryRouter>
        <AdminGalleryPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Galería' })).toBeInTheDocument();

    fireEvent.change(screen.getAllByLabelText('Epígrafe')[0], {
      target: { value: 'Trabajo destacado' },
    });
    fireEvent.click(screen.getAllByRole('checkbox', { name: /Ocultar de la galería/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Mover uno.jpg hacia abajo' }));
    fireEvent.click(screen.getByRole('button', { name: /Guardar galería/i }));

    await waitFor(() => {
      expect(updateAdminGallery).toHaveBeenCalledWith([
        expect.objectContaining({
          fileName: 'dos.jpg',
          caption: 'Segundo trabajo',
          hidden: false,
        }),
        expect.objectContaining({
          fileName: 'uno.jpg',
          caption: 'Trabajo destacado',
          hidden: true,
        }),
      ]);
    });
    expect(await screen.findByText('La galería se guardó correctamente.')).toBeInTheDocument();
  });
});
