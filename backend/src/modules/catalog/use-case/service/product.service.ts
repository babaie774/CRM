import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';

import { Inject, Injectable } from '@nestjs/common';

import { CATALOG_MESSAGES, PRODUCT_OPTIONS_LIMIT } from '../../domain/constant';
import { Product } from '../../domain/entity';
import {
  PRODUCT_REPOSITORY_TOKEN,
  ProductRepositoryPort,
} from '../../domain/interface';
import { ProductListQueryRequestDto, SaveProductRequestDto } from '../dto';
import { PriceBuyer, ProductLookupPort, ProductSnapshot } from '../port';

import { PricingService } from './pricing.service';

@Injectable()
export class ProductService implements ProductLookupPort {
  constructor(
    @Inject(PRODUCT_REPOSITORY_TOKEN)
    private readonly products: ProductRepositoryPort,
    private readonly pricing: PricingService
  ) {}

  findPage(query: ProductListQueryRequestDto): Promise<Page<Product>> {
    return this.products.findPage(query, query.toPageRequest());
  }

  findOptions(): Promise<Product[]> {
    return this.products.findOptions(PRODUCT_OPTIONS_LIMIT);
  }

  async create(input: SaveProductRequestDto): Promise<Product> {
    await this.checkSku(input.sku, null);
    return this.products.create(this.toValues(input));
  }

  async update(id: string, input: SaveProductRequestDto): Promise<Product> {
    const product = await this.getById(id);
    await this.checkSku(input.sku, id);
    Object.assign(product, this.toValues(input));
    return this.products.save(product);
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.products.softDelete(id);
  }

  /** With a buyer, prices come from the price list that applies to them (09.03). */
  async findSnapshots(
    ids: string[],
    buyer: PriceBuyer | null = null
  ): Promise<Map<string, ProductSnapshot>> {
    const products = await this.products.findByIds(Array.from(new Set(ids)));
    const prices = buyer
      ? await this.pricing.listPrices(buyer)
      : new Map<string, { unitPrice: number; listName: string }>();
    return new Map(
      products.map(product => {
        const listed = prices.get(product.id);
        return [
          product.id,
          {
            id: product.id,
            name: product.name,
            unit: product.unit,
            unitPrice: listed?.unitPrice ?? product.unitPrice,
            taxRate: product.taxRate,
            priceListName: listed?.listName ?? null,
            priceValidUntil: product.priceValidUntil,
          },
        ];
      })
    );
  }

  async findMaxDiscountPercent(): Promise<number | null> {
    return (await this.pricing.getSettings())?.maxDiscountPercent ?? null;
  }

  private async getById(id: string): Promise<Product> {
    const product = await this.products.findById(id);
    if (!product) {
      throw AppException.notFound(CATALOG_MESSAGES.NOT_FOUND);
    }
    return product;
  }

  private async checkSku(
    sku: string | undefined,
    currentId: string | null
  ): Promise<void> {
    if (!sku) return;
    const existing = await this.products.findBySku(sku);
    if (existing && existing.id !== currentId) {
      throw AppException.conflict(CATALOG_MESSAGES.SKU_TAKEN);
    }
  }

  private toValues(input: SaveProductRequestDto): Partial<Product> {
    return {
      name: input.name.trim(),
      sku: input.sku?.trim() || null,
      category: input.category ?? null,
      unit: input.unit ?? null,
      unitPrice: input.unitPrice,
      priceValidUntil: input.priceValidUntil?.slice(0, 10) ?? null,
      taxRate: input.taxRate ?? 0,
      description: input.description ?? null,
      isActive: input.isActive ?? true,
    };
  }
}
