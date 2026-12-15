import {
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const READ = 'Tenant users.';
const WRITE = 'OWNER and MANAGER.';
const CUSTOMER = 'Signed-in portal customer.';

export const kbCategoriesEndpoint = () =>
  describeEndpoint('Knowledge base categories', READ, [
    okResponse('The categories.'),
  ]);

export const kbSaveCategoryEndpoint = () =>
  describeEndpoint('Save a category', WRITE, [
    okResponse('Saved.'),
    forbiddenResponse(),
  ]);

export const kbRemoveCategoryEndpoint = () =>
  describeEndpoint(
    'Delete a category',
    `${WRITE} Its articles stay, with no category.`,
    [okResponse('Deleted.'), notFoundResponse()]
  );

export const kbArticlesEndpoint = () =>
  describeEndpoint(
    'Search articles',
    `${READ} Search in title, text and tags; newest change first (20.09).`,
    [okResponse('A page of articles.')]
  );

export const kbArticleEndpoint = () =>
  describeEndpoint('One article', READ, [
    okResponse('The article.'),
    notFoundResponse(),
  ]);

export const kbCreateArticleEndpoint = () =>
  describeEndpoint(
    'Write an article',
    `${WRITE} Published articles are searchable in the customer portal.`,
    [createdResponse('Saved.'), forbiddenResponse()]
  );

export const kbUpdateArticleEndpoint = () =>
  describeEndpoint('Change an article', WRITE, [
    okResponse('Saved.'),
    notFoundResponse(),
  ]);

export const kbRemoveArticleEndpoint = () =>
  describeEndpoint('Delete an article', WRITE, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const portalKbCategoriesEndpoint = () =>
  describeEndpoint('Help categories', CUSTOMER, [
    okResponse('The categories.'),
  ]);

export const portalKbArticlesEndpoint = () =>
  describeEndpoint('Search help articles', `${CUSTOMER} Published only.`, [
    okResponse('A page of articles.'),
  ]);

export const portalKbArticleEndpoint = () =>
  describeEndpoint(
    'Read a help article',
    `${CUSTOMER} Published only; counts a view.`,
    [okResponse('The article.'), notFoundResponse()]
  );
