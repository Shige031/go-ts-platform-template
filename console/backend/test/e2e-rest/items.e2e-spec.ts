import request from 'supertest';
import { setupE2ERest } from './e2e-setup-rest';

describe('ExternalV1Controller /myapp/v1/items', () => {
  const ctx = setupE2ERest();

  async function seedItem({
    name,
    description = null as string | null,
    status = 'PUBLISHED' as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
  }: {
    name: string;
    description?: string | null;
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  }) {
    return ctx.prisma.item.create({
      data: { name, description, status },
    });
  }

  const getItems = () => request(ctx.app.getHttpServer()).get('/myapp/v1/items');

  it('成功: PUBLISHED のアイテムのみを返す', async () => {
    await seedItem({ name: '公開アイテム', description: '説明文' });
    await seedItem({ name: '下書きアイテム', status: 'DRAFT' });
    await seedItem({ name: 'アーカイブ済みアイテム', status: 'ARCHIVED' });

    const res = await getItems();

    expect(res.status).toBe(200);
    expect(res.body?.data?.items).toHaveLength(1);
    expect(res.body.data.items[0]).toMatchObject({
      name: '公開アイテム',
      description: '説明文',
    });
    expect(res.body.data.items[0].id).toEqual(expect.any(String));
    expect(res.body.data.items[0].created_at).toEqual(expect.any(String));
    expect(res.body.data.items[0].updated_at).toEqual(expect.any(String));
  });

  it('アイテムが無い場合は空配列を返す', async () => {
    const res = await getItems();

    expect(res.status).toBe(200);
    expect(res.body?.data?.items).toEqual([]);
  });
});
