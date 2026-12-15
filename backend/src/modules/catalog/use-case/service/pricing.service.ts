import { todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { CATALOG_MESSAGES, PRICE_LIST_LIMIT } from '../../domain/constant';
import { PriceList, PricingSettings } from '../../domain/entity';
import {
  CATALOG_STORE_PORT,
  CatalogStorePort,
  PRODUCT_REPOSITORY_TOKEN,
  ProductRepositoryPort,
} from '../../domain/interface';
import { PriceBuyer, pickPrices } from '../../domain/util';
import {
  ProductPriceResponseDto,
  SavePriceListRequestDto,
  SavePricingSettingsRequestDto,
} from '../dto';

export interface ListPrice {
  unitPrice: number;
  listName: string;
}

/** Price lists per customer group, contract or campaign, and the discount limit (09.03, 09.04). */
@Injectable()
export class PricingService {
  constructor(
    @Inject(CATALOG_STORE_PORT) private readonly store: CatalogStorePort,
    @Inject(PRODUCT_REPOSITORY_TOKEN)
    private readonly products: ProductRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort
  ) {}

  findLists(): Promise<PriceList[]> {
    return this.store
      .of(PriceList)
      .findAll({}, { priority: 'DESC', name: 'ASC' }, PRICE_LIST_LIMIT);
  }

  async createList(input: SavePriceListRequestDto): Promise<PriceList> {
    return this.store.of(PriceList).create(await this.toValues(input));
  }

  async updateList(
    id: string,
    input: SavePriceListRequestDto
  ): Promise<PriceList> {
    const list = await this.getList(id);
    Object.assign(list, await this.toValues(input));
    return this.store.of(PriceList).save(list);
  }

  async removeList(id: string): Promise<void> {
    await this.getList(id);
    await this.store.of(PriceList).softDelete(id);
  }

  /** The prices of these products for this buyer today, for the invoice form. */
  async quote(
    productIds: string[],
    contactId: string | undefined
  ): Promise<ProductPriceResponseDto[]> {
    const products = await this.products.findByIds(
      Array.from(new Set(productIds))
    );
    const buyer = contactId ? await this.buyerOf(contactId) : null;
    const prices = await this.listPrices(buyer);
    const today = todayDateOnly();
    return products.map(product => {
      const listed = prices.get(product.id);
      return {
        productId: product.id,
        name: product.name,
        unitPrice: listed?.unitPrice ?? product.unitPrice,
        basePrice: product.unitPrice,
        taxRate: product.taxRate,
        unit: product.unit,
        priceListName: listed?.listName ?? null,
        priceValidUntil: product.priceValidUntil,
        isPriceExpired: Boolean(
          product.priceValidUntil && product.priceValidUntil < today
        ),
      };
    });
  }

  /** Prices from the lists that apply to this buyer today. */
  async listPrices(buyer: PriceBuyer | null): Promise<Map<string, ListPrice>> {
    const lists = await this.store
      .of(PriceList)
      .findAll({ isActive: true }, undefined, PRICE_LIST_LIMIT);
    return pickPrices(lists, buyer, todayDateOnly());
  }

  async buyerOf(contactId: string): Promise<PriceBuyer | null> {
    const contact = await this.contacts.findBillingInfo(contactId);
    return contact ? { contactId, tags: contact.tags } : null;
  }

  async getSettings(): Promise<PricingSettings | null> {
    return this.store.of(PricingSettings).findOne({});
  }

  async saveSettings(
    input: SavePricingSettingsRequestDto
  ): Promise<PricingSettings> {
    const store = this.store.of(PricingSettings);
    const current = await store.findOne({});
    const maxDiscountPercent = input.maxDiscountPercent ?? null;
    if (!current) return store.create({ maxDiscountPercent });
    current.maxDiscountPercent = maxDiscountPercent;
    return store.save(current);
  }

  private async getList(id: string): Promise<PriceList> {
    const list = await this.store.of(PriceList).findById(id);
    if (!list)
      throw AppException.notFound(CATALOG_MESSAGES.PRICE_LIST_NOT_FOUND);
    return list;
  }

  private async toValues(
    input: SavePriceListRequestDto
  ): Promise<Partial<PriceList>> {
    const validFrom = input.validFrom?.slice(0, 10) ?? null;
    const validTo = input.validTo?.slice(0, 10) ?? null;
    if (validFrom && validTo && validTo < validFrom)
      throw AppException.badRequest(CATALOG_MESSAGES.PRICE_LIST_BAD_DATES);
    const productIds = Array.from(
      new Set(input.items.map(item => item.productId))
    );
    const found = await this.products.findByIds(productIds);
    if (found.length !== productIds.length)
      throw AppException.badRequest(
        CATALOG_MESSAGES.PRICE_LIST_UNKNOWN_PRODUCT
      );
    const prices = new Map(
      input.items.map(item => [item.productId, item.unitPrice])
    );
    return {
      name: input.name.trim(),
      contactTag: input.contactTag?.trim() || null,
      contactIds: Array.from(new Set(input.contactIds ?? [])),
      validFrom,
      validTo,
      priority: input.priority ?? 0,
      items: [...prices].map(([productId, unitPrice]) => ({
        productId,
        unitPrice,
      })),
      isActive: input.isActive ?? true,
    };
  }
}
