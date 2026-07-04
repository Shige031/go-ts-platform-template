/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
  'query IsLoggedIn {\n  isLoggedIn\n}': typeof types.IsLoggedInDocument;
  'mutation EstablishSession($idToken: String!) {\n  establishSession(idToken: $idToken) {\n    ok\n  }\n}': typeof types.EstablishSessionDocument;
  'mutation DeleteItem($id: String!) {\n  deleteItem(id: $id)\n}': typeof types.DeleteItemDocument;
  'query Item($id: String!) {\n  item(id: $id) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}': typeof types.ItemDocument;
  'mutation UpdateItem($input: UpdateItemInput!) {\n  updateItem(input: $input) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}': typeof types.UpdateItemDocument;
  'mutation CreateItem($input: CreateItemInput!) {\n  createItem(input: $input) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}': typeof types.CreateItemDocument;
  'query Items($input: FindItemsInput!) {\n  items(input: $input) {\n    nodes {\n      id\n      name\n      description\n      status\n      createdAt\n      updatedAt\n    }\n    totalCount\n    pageInfo {\n      offset\n      limit\n      hasNextPage\n      hasPreviousPage\n    }\n  }\n}': typeof types.ItemsDocument;
};
const documents: Documents = {
  'query IsLoggedIn {\n  isLoggedIn\n}': types.IsLoggedInDocument,
  'mutation EstablishSession($idToken: String!) {\n  establishSession(idToken: $idToken) {\n    ok\n  }\n}':
    types.EstablishSessionDocument,
  'mutation DeleteItem($id: String!) {\n  deleteItem(id: $id)\n}':
    types.DeleteItemDocument,
  'query Item($id: String!) {\n  item(id: $id) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}':
    types.ItemDocument,
  'mutation UpdateItem($input: UpdateItemInput!) {\n  updateItem(input: $input) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}':
    types.UpdateItemDocument,
  'mutation CreateItem($input: CreateItemInput!) {\n  createItem(input: $input) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}':
    types.CreateItemDocument,
  'query Items($input: FindItemsInput!) {\n  items(input: $input) {\n    nodes {\n      id\n      name\n      description\n      status\n      createdAt\n      updatedAt\n    }\n    totalCount\n    pageInfo {\n      offset\n      limit\n      hasNextPage\n      hasPreviousPage\n    }\n  }\n}':
    types.ItemsDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: 'query IsLoggedIn {\n  isLoggedIn\n}',
): (typeof documents)['query IsLoggedIn {\n  isLoggedIn\n}'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: 'mutation EstablishSession($idToken: String!) {\n  establishSession(idToken: $idToken) {\n    ok\n  }\n}',
): (typeof documents)['mutation EstablishSession($idToken: String!) {\n  establishSession(idToken: $idToken) {\n    ok\n  }\n}'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: 'mutation DeleteItem($id: String!) {\n  deleteItem(id: $id)\n}',
): (typeof documents)['mutation DeleteItem($id: String!) {\n  deleteItem(id: $id)\n}'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: 'query Item($id: String!) {\n  item(id: $id) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}',
): (typeof documents)['query Item($id: String!) {\n  item(id: $id) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: 'mutation UpdateItem($input: UpdateItemInput!) {\n  updateItem(input: $input) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}',
): (typeof documents)['mutation UpdateItem($input: UpdateItemInput!) {\n  updateItem(input: $input) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: 'mutation CreateItem($input: CreateItemInput!) {\n  createItem(input: $input) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}',
): (typeof documents)['mutation CreateItem($input: CreateItemInput!) {\n  createItem(input: $input) {\n    id\n    name\n    description\n    status\n    createdAt\n    updatedAt\n  }\n}'];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: 'query Items($input: FindItemsInput!) {\n  items(input: $input) {\n    nodes {\n      id\n      name\n      description\n      status\n      createdAt\n      updatedAt\n    }\n    totalCount\n    pageInfo {\n      offset\n      limit\n      hasNextPage\n      hasPreviousPage\n    }\n  }\n}',
): (typeof documents)['query Items($input: FindItemsInput!) {\n  items(input: $input) {\n    nodes {\n      id\n      name\n      description\n      status\n      createdAt\n      updatedAt\n    }\n    totalCount\n    pageInfo {\n      offset\n      limit\n      hasNextPage\n      hasPreviousPage\n    }\n  }\n}'];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> =
  TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
