import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { CATALOG_MESSAGES } from '../../domain/constant';
import { Product } from '../../domain/entity';
import { ProductRepositoryPort } from '../../domain/interface';
import { SaveProductRequestDto } from '../dto';

import { PricingService } from './pricing.service';
import { ProductService } from './product.service';

const PRICE = 250_000;
const TAX_RATE = 10;

const product = (values: Partial<Product> = {}): Product =>
  Object.assign(new Product(), {
    id: 'product-1',
    name: 'Course',
    sku: 'C-1',
    unit: 'seat',
    unitPrice: PRICE,
    priceValidUntil: null,
    taxRate: TAX_RATE,
    ...values,
  });

function setup() {
  const products = {
    findById: jest.fn().mockResolvedValue(product()),
    findBySku: jest.fn().mockResolvedValue(null),
    findByIds: jest.fn().mockResolvedValue([product()]),
    create: jest.fn(async (row: Partial<Product>) => product(row)),
    save: jest.fn(async (row: Product) => row),
    softDelete: jest.fn(),
  };
  const pricing = {
    listPrices: jest.fn().mockResolvedValue(new Map()),
    getSettings: jest.fn().mockResolvedValue(null),
  };
  const service = new ProductService(
    products as unknown as ProductRepositoryPort,
    pricing as unknown as PricingService
  );
  return { service, products };
}

const input = (values: Partial<SaveProductRequestDto> = {}) =>
  Object.assign(new SaveProductRequestDto(), {
    name: ' Course ',
    sku: ' C-1 ',
    unitPrice: PRICE,
    ...values,
  });

describe('ProductService', () => {
  it('trims and fills defaults on create', async () => {
    const t = setup();
    await t.service.create(input());
    expect(t.products.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Course',
        sku: 'C-1',
        taxRate: 0,
        isActive: true,
      })
    );
  });

  it('refuses a code another product already uses', async () => {
    const t = setup();
    t.products.findBySku.mockResolvedValue(product({ id: 'product-2' }));
    await expect(t.service.create(input())).rejects.toMatchObject({
      statusCode: AppException.conflict().statusCode,
      message: CATALOG_MESSAGES.SKU_TAKEN,
    });
  });

  it('lets a product keep its own code on update', async () => {
    const t = setup();
    t.products.findBySku.mockResolvedValue(product());
    await t.service.update('product-1', input({ unitPrice: PRICE * 2 }));
    expect(t.products.save).toHaveBeenCalledWith(
      expect.objectContaining({ unitPrice: PRICE * 2 })
    );
  });

  it('returns 404 for a product the repository cannot see', async () => {
    const t = setup();
    t.products.findById.mockResolvedValue(null);
    await expect(t.service.remove('x')).rejects.toMatchObject({
      statusCode: AppException.notFound().statusCode,
    });
    expect(t.products.softDelete).not.toHaveBeenCalled();
  });

  it('gives invoice snapshots and asks for each id once', async () => {
    const t = setup();
    const snapshots = await t.service.findSnapshots(['product-1', 'product-1']);
    expect(t.products.findByIds).toHaveBeenCalledWith(['product-1']);
    expect(snapshots.get('product-1')).toEqual({
      id: 'product-1',
      name: 'Course',
      unit: 'seat',
      unitPrice: PRICE,
      taxRate: TAX_RATE,
      priceListName: null,
      priceValidUntil: null,
    });
  });
});
