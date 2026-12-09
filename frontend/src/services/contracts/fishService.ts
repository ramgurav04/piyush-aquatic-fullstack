import type { Species } from '@/domain/fish/species';
import type { CatalogProduct } from '@/domain/catalog/product-listing';
import type { ProductListing } from '@/domain/catalog/product-listing';

export interface IFishService {
  getCatalog(): Promise<CatalogProduct[]>;
  getProductById(id: string): Promise<CatalogProduct | null>;
  getAllSpecies(): Promise<Species[]>;
  createSpecies(species: Species, listing: ProductListing): Promise<Species>;
  updateSpecies(id: string, species: Species): Promise<Species>;
  deleteSpecies(id: string): Promise<void>;
}
