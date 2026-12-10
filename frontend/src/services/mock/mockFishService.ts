import type { IFishService } from '../contracts/fishService';
import type { Species } from '@/domain/fish/species';
import type { CatalogProduct } from '@/domain/catalog/product-listing';
import type { ProductListing } from '@/domain/catalog/product-listing';
import { composeCatalogProduct } from '@/domain/catalog/product-listing';
import { seedSpecies, seedListings } from '@/data/seed/fish';
import { mockInventoryService } from './mockInventoryService';
import { mockBreedingBatchService } from './mockBreedingBatchService';
import { storage } from '../storage';

const CATALOG_STORAGE_KEY = 'fish_catalog';

interface FishCatalogData {
  species: Species[];
  listings: ProductListing[];
}

export class MockFishService implements IFishService {
  private getCatalogData(): FishCatalogData {
    return storage.getItem<FishCatalogData>(CATALOG_STORAGE_KEY, {
      species: seedSpecies,
      listings: seedListings,
    });
  }

  public async getAllSpecies(): Promise<Species[]> {
    return this.getCatalogData().species;
  }

  public async getCatalog(): Promise<CatalogProduct[]> {
    const stock = await mockInventoryService.getStockRecords();
    const { species: speciesRecords, listings } = this.getCatalogData();
    return listings.map((listing) => {
      const speciesRecord = speciesRecords.find((s) => s.id === listing.speciesId) || {
        id: listing.speciesId,
        name: listing.id,
        scientificName: '',
        category: 'Cichlid',
      };
      return composeCatalogProduct(listing, speciesRecord, stock);
    });
  }

  public async getProductById(id: string): Promise<CatalogProduct | null> {
    const catalog = await this.getCatalog();
    return catalog.find((item) => item.id === id || item.speciesId === id) || null;
  }

  public async createSpecies(species: Species, listing: ProductListing): Promise<Species> {
    if (species.id !== listing.speciesId || listing.id !== species.id) {
      throw new Error('Species and catalog listing identifiers must match.');
    }

    const catalogData = this.getCatalogData();
    if (catalogData.species.some((item) => item.id === species.id)) {
      throw new Error(`A species with the identifier "${species.id}" already exists.`);
    }

    storage.setItem(CATALOG_STORAGE_KEY, {
      species: [...catalogData.species, species],
      listings: [...catalogData.listings, listing],
    });
    return species;
  }

  public async updateSpecies(id: string, species: Species): Promise<Species> {
    if (species.id !== id) throw new Error('The species ID cannot be changed.');
    const catalogData = this.getCatalogData();
    const index = catalogData.species.findIndex((item) => item.id === id);
    if (index === -1) throw new Error(`Species "${id}" was not found.`);
    catalogData.species[index] = species;
    storage.setItem(CATALOG_STORAGE_KEY, catalogData);
    return species;
  }

  public async deleteSpecies(id: string): Promise<void> {
    const catalogData = this.getCatalogData();
    if (!catalogData.species.some((item) => item.id === id)) {
      throw new Error(`Species "${id}" was not found.`);
    }
    const [stock, batches] = await Promise.all([
      mockInventoryService.getStockRecords(),
      mockBreedingBatchService.getBatches(),
    ]);
    if (
      catalogData.listings.some((listing) => listing.speciesId === id)
      || stock.some((record) => record.speciesId === id)
      || batches.some((batch) => batch.speciesId === id)
    ) {
      throw new Error('Cannot delete this species while a catalog listing, stock record, or breeding batch references it. Remove those related records first; no data was deleted.');
    }
    storage.setItem(CATALOG_STORAGE_KEY, {
      ...catalogData,
      species: catalogData.species.filter((item) => item.id !== id),
    });
  }
}

export const mockFishService = new MockFishService();
