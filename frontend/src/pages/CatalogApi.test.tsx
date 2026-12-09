import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { CatalogProduct } from '@/domain/catalog/product-listing';
import { Catalog } from './Catalog';
import { Landing } from './Landing';
import { ProductDetails } from './ProductDetails';
import { ThemeProvider } from '@/context/ThemeProvider';

const mocks = vi.hoisted(() => ({
  getCatalog: vi.fn(),
  getProductById: vi.fn(),
  addToCart: vi.fn(),
}));

vi.mock('@/services', () => ({
  fishService: {
    getCatalog: mocks.getCatalog,
    getProductById: mocks.getProductById,
  },
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: null }),
}));

vi.mock('@/hooks/useCommerce', () => ({
  useCommerce: () => ({ addToCart: mocks.addToCart, cart: [] }),
}));

const pearlGourami: CatalogProduct = {
  id: 'pearl-gourami',
  speciesId: 'pearl-gourami',
  name: 'Pearl Gourami',
  scientificName: 'Trichopodus leerii',
  category: 'Livebearer',
  description: 'A peaceful freshwater fish.',
  imageUrl: 'https://example.com/pearl-gourami.jpg',
  priceLabel: 'Price shared on enquiry',
  demoPriceLabel: 'Price shared on enquiry',
  featured: true,
  sellableQuantity: 8,
  availability: 'Limited demo availability',
  availabilityStatus: 'Low Stock',
  careLevel: 'Moderate',
  tempRangeCelsius: '24°C - 28°C',
  phRange: '6.0 - 8.0',
};

const renderWithQuery = (element: React.ReactNode, initialPath = '/') => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialPath]}>
          {element}
        </MemoryRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('live catalog pages', () => {
  it('shows landing sections and at most four featured products from the catalog service', async () => {
    mocks.getCatalog.mockResolvedValue([
      ...['Discus', 'Arowana', 'Angelfish', 'Guppy', 'Tetra'].map((name) => ({
        ...pearlGourami,
        id: name.toLowerCase(),
        speciesId: name.toLowerCase(),
        name,
        scientificName: `${name} species`,
      })),
    ]);
    renderWithQuery(<Landing />);

    expect(await screen.findByText('Discus')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'From browsing to availability.' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'An enquiry, with no guesswork.' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'A local farm, close to the aquatic world.' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Tell us what you are looking for.' })).toBeTruthy();
    expect(screen.getByText('Guppy')).toBeTruthy();
    expect(screen.queryByText('Tetra')).toBeNull();
    expect(screen.getAllByRole('article').filter((element) => element.classList.contains('fish-card'))).toHaveLength(4);
  });

  it('renders catalog products returned by the selected fish service', async () => {
    mocks.getCatalog.mockResolvedValue([pearlGourami]);
    renderWithQuery(<Catalog />);

    expect(await screen.findByText('Pearl Gourami')).toBeTruthy();
    expect(mocks.getCatalog).toHaveBeenCalledOnce();
    expect(screen.getAllByText('Limited demo availability').length).toBeGreaterThan(0);
  });

  it('loads product details from the catalog service using the route ID', async () => {
    mocks.getProductById.mockResolvedValue(pearlGourami);
    renderWithQuery(
      <Routes>
        <Route path="/products/:id" element={<ProductDetails />} />
      </Routes>,
      '/products/pearl-gourami',
    );

    expect(await screen.findByText('Pearl Gourami')).toBeTruthy();
    expect(mocks.getProductById).toHaveBeenCalledWith('pearl-gourami');
    expect(screen.getByText('A peaceful freshwater fish.')).toBeTruthy();
  });
});
