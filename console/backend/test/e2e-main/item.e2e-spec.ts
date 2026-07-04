import request from 'supertest';
import { setupE2E } from './e2e-setup';
import type { CurrentUser } from 'src/util/types/user';

const baseUser: CurrentUser = {
  id: 'user-1',
  name: 'テストユーザー',
  role: 'client',
  companyRoles: {},
  projectRoles: {},
};

describe('Item (GraphQL)', () => {
  const ctx = setupE2E({ baseUser });

  const gql = (query: string, variables?: Record<string, unknown>) =>
    request(ctx.app.getHttpServer())
      .post('/myapp/graphql')
      .send({ query, variables });

  async function seedItem({
    name = 'テストアイテム',
    description = null as string | null,
    status = 'DRAFT' as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
  } = {}) {
    return ctx.prisma.item.create({
      data: { name, description, status },
    });
  }

  describe('createItem', () => {
    it('アイテムを作成できる（status 未指定は DRAFT）', async () => {
      const res = await gql(
        `mutation ($input: CreateItemInput!) {
          createItem(input: $input) {
            id
            name
            description
            status
          }
        }`,
        { input: { name: '新規アイテム', description: '説明文' } },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.createItem).toMatchObject({
        name: '新規アイテム',
        description: '説明文',
        status: 'DRAFT',
      });

      const created = await ctx.prisma.item.findUniqueOrThrow({
        where: { id: res.body.data.createItem.id },
      });
      expect(created.name).toBe('新規アイテム');
    });

    it('validation error: 空の name を 400 相当で返す', async () => {
      const res = await gql(
        `mutation ($input: CreateItemInput!) {
          createItem(input: $input) { id }
        }`,
        { input: { name: '' } },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors?.[0]?.extensions?.type).toBe('VALIDATION_ERROR');
    });
  });

  describe('items', () => {
    it('作成日時の降順で一覧を取得でき、ページ情報が正しい', async () => {
      for (let i = 0; i < 3; i++) {
        await seedItem({ name: `アイテム${i}` });
      }

      const res = await gql(
        `query ($input: FindItemsInput!) {
          items(input: $input) {
            nodes { id name status }
            totalCount
            pageInfo { offset limit hasNextPage hasPreviousPage }
          }
        }`,
        { input: { offsetPagination: { offset: 0, limit: 2 } } },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.items.nodes).toHaveLength(2);
      expect(res.body.data.items.totalCount).toBe(3);
      expect(res.body.data.items.pageInfo).toEqual({
        offset: 0,
        limit: 2,
        hasNextPage: true,
        hasPreviousPage: false,
      });
    });

    it('status で絞り込める', async () => {
      await seedItem({ name: '下書き', status: 'DRAFT' });
      await seedItem({ name: '公開中', status: 'PUBLISHED' });

      const res = await gql(
        `query ($input: FindItemsInput!) {
          items(input: $input) {
            nodes { name status }
            totalCount
          }
        }`,
        {
          input: {
            status: 'PUBLISHED',
            offsetPagination: { offset: 0, limit: 10 },
          },
        },
      );

      expect(res.status).toBe(200);
      expect(res.body.data.items.totalCount).toBe(1);
      expect(res.body.data.items.nodes[0]).toEqual({
        name: '公開中',
        status: 'PUBLISHED',
      });
    });
  });

  describe('item', () => {
    it('id で単一アイテムを取得できる', async () => {
      const seeded = await seedItem({
        name: '単一取得',
        description: '説明',
        status: 'PUBLISHED',
      });

      const res = await gql(
        `query ($id: String!) {
          item(id: $id) {
            id
            name
            description
            status
          }
        }`,
        { id: seeded.id },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.item).toEqual({
        id: seeded.id,
        name: '単一取得',
        description: '説明',
        status: 'PUBLISHED',
      });
    });

    it('存在しない id は NOT_FOUND を返す', async () => {
      const res = await gql(
        `query ($id: String!) {
          item(id: $id) { id }
        }`,
        { id: '5ca7ff64-b5f8-4b94-b0ad-ff899a96c111' },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors?.[0]?.extensions?.type).toBe('NOT_FOUND');
    });
  });

  describe('updateItem', () => {
    it('アイテムを更新できる', async () => {
      const seeded = await seedItem({ name: '更新前' });

      const res = await gql(
        `mutation ($input: UpdateItemInput!) {
          updateItem(input: $input) {
            id
            name
            description
            status
          }
        }`,
        {
          input: {
            id: seeded.id,
            name: '更新後',
            description: '更新済み説明',
            status: 'PUBLISHED',
          },
        },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.updateItem).toEqual({
        id: seeded.id,
        name: '更新後',
        description: '更新済み説明',
        status: 'PUBLISHED',
      });
    });

    it('存在しない id は NOT_FOUND を返す', async () => {
      const res = await gql(
        `mutation ($input: UpdateItemInput!) {
          updateItem(input: $input) { id }
        }`,
        {
          input: {
            id: '5ca7ff64-b5f8-4b94-b0ad-ff899a96c111',
            name: '更新後',
            status: 'PUBLISHED',
          },
        },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors?.[0]?.extensions?.type).toBe('NOT_FOUND');
    });
  });

  describe('deleteItem', () => {
    it('アイテムを削除できる', async () => {
      const seeded = await seedItem({ name: '削除対象' });

      const res = await gql(
        `mutation ($id: String!) {
          deleteItem(id: $id)
        }`,
        { id: seeded.id },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.deleteItem).toBe(true);

      expect(await ctx.prisma.item.count()).toBe(0);
    });

    it('存在しない id は NOT_FOUND を返す', async () => {
      const res = await gql(
        `mutation ($id: String!) {
          deleteItem(id: $id)
        }`,
        { id: '5ca7ff64-b5f8-4b94-b0ad-ff899a96c111' },
      );

      expect(res.status).toBe(200);
      expect(res.body.errors?.[0]?.extensions?.type).toBe('NOT_FOUND');
    });
  });
});
