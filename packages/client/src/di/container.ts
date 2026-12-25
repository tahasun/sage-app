import { HttpCatalogAdapter } from '@infrastructure/http/HttpCatalogAdapter';
import { HttpSalesAdapter } from '@infrastructure/http/HttpSalesAdapter';
import { ICatalogRepository } from '@domain/ports/ICatalogRepository';
import { ISalesRepository } from '@domain/ports/ISalesRepository';
import { GetCatalogUseCase } from '@application/use-cases/GetCatalog';
import { CreateSaleUseCase } from '@application/use-cases/CreateSale';
import { GetSalesHistoryUseCase } from '@application/use-cases/GetSalesHistory';

// Dependency Injection Container
// Singleton pattern - creates and holds all dependencies
export class DIContainer {
  private static instance: DIContainer;

  // Repositories (adapters)
  private catalogRepository: ICatalogRepository;
  private salesRepository: ISalesRepository;

  // Use cases
  private getCatalogUseCase: GetCatalogUseCase;
  private createSaleUseCase: CreateSaleUseCase;
  private getSalesHistoryUseCase: GetSalesHistoryUseCase;

  private constructor() {
    this.catalogRepository = new HttpCatalogAdapter();
    this.salesRepository = new HttpSalesAdapter();

    // Initialize use cases with dependencies
    this.getCatalogUseCase = new GetCatalogUseCase(this.catalogRepository);
    this.createSaleUseCase = new CreateSaleUseCase(this.salesRepository);
    this.getSalesHistoryUseCase = new GetSalesHistoryUseCase(this.salesRepository);

    console.log('[DIContainer] Initialized with HTTP adapters');
  }

  static getInstance(): DIContainer {
    if (!DIContainer.instance) {
      DIContainer.instance = new DIContainer();
    }
    return DIContainer.instance;
  }

  // Getters for use cases
  getGetCatalogUseCase(): GetCatalogUseCase {
    return this.getCatalogUseCase;
  }

  getCreateSaleUseCase(): CreateSaleUseCase {
    return this.createSaleUseCase;
  }

  getGetSalesHistoryUseCase(): GetSalesHistoryUseCase {
    return this.getSalesHistoryUseCase;
  }

  // Getters for repositories (for direct access if needed)
  getCatalogRepository(): ICatalogRepository {
    return this.catalogRepository;
  }

  getSalesRepository(): ISalesRepository {
    return this.salesRepository;
  }
}

// Export singleton instance
export const container = DIContainer.getInstance();
