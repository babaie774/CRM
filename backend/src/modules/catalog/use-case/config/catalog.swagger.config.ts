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
