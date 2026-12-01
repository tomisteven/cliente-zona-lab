import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import GalleryPage from './GalleryPage.jsx';
import { listGalleryImages } from './gallery.api.js';

vi.mock('./gallery.api.js', () => ({
  listGalleryImages: vi.fn(),
}));

const ITEMS = [
  {
    id: 'uno.jpg',
    url: '/uploads/media/uno.jpg',
    alt: 'Bolso Deportivo Club personalizado',
    width: 1200,
    height: 900,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'dos.jpg',
    url: '/uploads/media/dos.jpg',
    alt: 'Mochila Urbana Compacta personalizada',
    width: 1200,
    height: 900,
    createdAt: '2026-11-30T10:00:00.000Z',
  },
];

describe('GalleryPage', () => {
  beforeEach(() => {
    listGalleryImages.mockResolvedValue({ items: ITEMS });
  });

  it('muestra los trabajos y abre la vista ampliada', async () => {
    render(
      <MemoryRouter>
        <GalleryPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', { name: /Ideas que se convierten en piezas únicas/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Ampliar Bolso Deportivo Club personalizado' }),
    );

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('Bolso Deportivo Club personalizado')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Trabajo siguiente' }));
    expect(screen.getByText('Mochila Urbana Compacta personalizada')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar vista ampliada' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('muestra un estado vacío cuando no hay trabajos', async () => {
    listGalleryImages.mockResolvedValue({ items: [] });

    render(
      <MemoryRouter>
        <GalleryPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Todavía no hay trabajos publicados.')).toBeInTheDocument();
  });
});
