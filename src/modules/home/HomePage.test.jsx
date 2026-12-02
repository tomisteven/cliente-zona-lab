import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import HomePage from './HomePage.jsx';
import { SiteSettingsContext } from '../site-settings/site-settings.context.js';

vi.mock('../catalog/catalog.api.js', () => ({
  listCatalogProducts: vi.fn().mockResolvedValue({ items: [] }),
}));

vi.mock('../../shared/hooks/usePageMeta.js', () => ({
  usePageMeta: vi.fn(),
}));

const BASE_SETTINGS = {
  whatsappNumber: '',
  heroTitle: 'Título de portada',
  heroSubtitle: 'Subtítulo de portada',
  heroImageUrl: '',
  heroVideoDesktopUrl: '',
  heroVideoMobileUrl: '',
  logoUrl: '',
};

const DESKTOP_VIDEO =
  'https://res.cloudinary.com/demo/video/upload/q_auto:best,f_mp4/zona-lab/media/desktop.mp4';
const MOBILE_VIDEO =
  'https://res.cloudinary.com/demo/video/upload/q_auto:best,f_mp4/zona-lab/media/mobile.mp4';

function renderHome(settings) {
  return render(
    <MemoryRouter>
      <SiteSettingsContext.Provider value={{ ...BASE_SETTINGS, ...settings }}>
        <HomePage />
      </SiteSettingsContext.Provider>
    </MemoryRouter>,
  );
}

function mockViewport({ mobile }) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: mobile && query.includes('max-width: 900px'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

afterEach(() => {
  delete window.matchMedia;
});

describe('HomePage', () => {
  it('muestra el video de escritorio a pantalla completa', () => {
    renderHome({
      heroVideoDesktopUrl: DESKTOP_VIDEO,
      heroVideoMobileUrl: MOBILE_VIDEO,
    });

    expect(document.querySelector('.hero-home--video')).toBeTruthy();
    expect(screen.getByText('Título de portada')).toBeInTheDocument();
    expect(document.querySelector('.hero-home__media source')).toHaveAttribute(
      'src',
      DESKTOP_VIDEO,
    );
  });

  it('usa el video de mobile en pantallas chicas', () => {
    mockViewport({ mobile: true });

    renderHome({
      heroVideoDesktopUrl: DESKTOP_VIDEO,
      heroVideoMobileUrl: MOBILE_VIDEO,
    });

    expect(document.querySelector('.hero-home__media source')).toHaveAttribute('src', MOBILE_VIDEO);
  });

  it('mantiene el banner original cuando no hay video', () => {
    renderHome({});

    expect(document.querySelector('.hero-home--video')).toBeNull();
    expect(document.querySelector('.hero-home__visual')).toBeTruthy();
    expect(document.querySelector('.hero-home__media')).toBeNull();
  });
});
