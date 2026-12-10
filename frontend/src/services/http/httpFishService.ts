import { isAxiosError } from 'axios';
import type { IFishService } from '../contracts/fishService';
import type { ProductListing, CatalogProduct } from '@/domain/catalog/product-listing';
import type { Species } from '@/domain/fish/species';
import { apiClient } from './apiClient';

export class HttpFishService implements IFishService {
  public async getCatalog(): Promise<CatalogProduct[]> {
    const response = await apiClient.get<CatalogProduct[]>('/catalog');
    return response.data;
  }

  public async getProductById(id: string): Promise<CatalogProduct | null> {
    try {
      const response = await apiClient.get<CatalogProduct>(`/catalog/${encodeURIComponent(id)}`);
      return response.data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null;
      throw error;
    }
  }

  public async getAllSpecies(): Promise<Species[]> {
    const response = await apiClient.get<Species[]>('/admin/species');
    return response.data;
  }

  public async createSpecies(species: Species, listing: ProductListing): Promise<Species> {
    const response = await apiClient.post<Species>('/admin/species', { species, listing });
    return response.data;
  }

  public async updateSpecies(id: string, species: Species): Promise<Species> {
    const response = await apiClient.patch<Species>(
      `/admin/species/${encodeURIComponent(id)}`,
      species
    );
    return response.data;
  }

  public async deleteSpecies(id: string): Promise<void> {
    await apiClient.delete(`/admin/species/${encodeURIComponent(id)}`);
  }
}
