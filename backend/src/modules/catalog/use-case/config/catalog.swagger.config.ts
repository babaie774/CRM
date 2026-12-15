import {
  conflictResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

export const listProductsEndpoint = () =>
  describeEndpoint(
    'List products and services',
    'Tenant users. Search by name or SKU; filter by category or active state.',
    [okResponse('A page of products.')]
  );

export const productOptionsEndpoint = () =>
  describeEndpoint(
    'Product picker',
    'Tenant users. Active products for invoice lines.',
    [okResponse('Products, by name.')]
  );

export const saveProductEndpoint = () =>
  describeEndpoint(
    'Create or update a product',
    'OWNER and MANAGER. Prices are rials; taxRate is a percent.',
    [
      okResponse('The product.'),
      createdResponse('Created.'),
      forbiddenResponse(),
      conflictResponse('SKU taken.'),
    ]
  );

export const deleteProductEndpoint = () =>
  describeEndpoint(
    'Delete a product',
    'OWNER and MANAGER. Old invoices keep their copied line text.',
    [okResponse('Deleted.'), notFoundResponse()]
  );

export const listPriceListsEndpoint = () =>
  describeEndpoint(
    'List price lists',
    'Tenant users. Prices per customer group (contact tag), contract (contacts) or campaign, with dates and priority (09.03).',
    [okResponse('Price lists, highest priority first.')]
  );

export const savePriceListEndpoint = () =>
  describeEndpoint(
    'Create or update a price list',
    'OWNER and MANAGER. A list with no tag and no contacts applies to everyone; the highest priority wins, then the most specific list.',
    [
      okResponse('The list.'),
      createdResponse('Created.'),
      forbiddenResponse(),
      notFoundResponse(),
    ]
  );

export const deletePriceListEndpoint = () =>
  describeEndpoint('Delete a price list', 'OWNER and MANAGER.', [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const quotePricesEndpoint = () =>
  describeEndpoint(
    'Prices for a buyer',
    'Tenant users. The price of each product for this contact today, after price lists, with the base price and whether its validity date has passed (09.02, 09.03).',
    [okResponse('One price per product.')]
  );

export const pricingSettingsEndpoint = () =>
  describeEndpoint(
    'Discount limit',
    "Read: tenant users. Write: OWNER and MANAGER. Above this line discount percent an expert's invoice or quote waits for a manager (09.04).",
    [okResponse('The settings.'), forbiddenResponse()]
  );
