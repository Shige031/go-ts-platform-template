import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useToast } from '@/components/ui/toast/useToast';
import type { ItemsQuery, ItemStatus } from '@/generated/graphql';
import { ItemsDocument } from '@/generated/graphql';
import { useOffsetPagination } from '@/hooks/useOffsetPagination';
import { useQuery } from '@apollo/client/react';
import { toStaticDateString } from '@/util/date';

export type ItemListRow = {
  id: string;
  name: string;
  description: string;
  status: ItemStatus;
  detailLink: string;
  createdAt: string;
  updatedAt: string;
};

const PER_PAGE_OPTIONS = [10, 20, 50];

const toItemListRow = (
  item: ItemsQuery['items']['nodes'][number],
): ItemListRow => ({
  id: item.id,
  name: item.name,
  description: item.description ?? '',
  status: item.status,
  detailLink: `/myapp/items/${item.id}`,
  createdAt: toStaticDateString(item.createdAt, 'YYYY/MM/DD HH:mm'),
  updatedAt: toStaticDateString(item.updatedAt, 'YYYY/MM/DD HH:mm'),
});

export const useItemListPage = () => {
  const { toast } = useToast();
  const location = useLocation();
  const { page, perPage, offset, sp } = useOffsetPagination({
    defaultPage: 1,
    defaultPerPage: 20,
    allowedPerPages: PER_PAGE_OPTIONS,
  });

  const { data, loading, error, refetch } = useQuery(ItemsDocument, {
    variables: {
      input: {
        offsetPagination: { offset, limit: perPage },
      },
    },
  });

  useEffect(() => {
    if (!error) return;
    toast({
      title: '取得に失敗しました',
      description: error.message,
      variant: 'error',
    });
  }, [error, toast]);

  const items = useMemo(
    () => data?.items.nodes.map((item) => toItemListRow(item)) ?? [],
    [data?.items.nodes],
  );
  const totalCount = data?.items.totalCount ?? 0;
  const currentCount = items.length;
  const maxPage = Math.max(1, Math.ceil(totalCount / perPage));

  const getLink = (nextPage: number): string | null => {
    if (nextPage < 1) return null;
    if (nextPage > maxPage) return null;
    const next = new URLSearchParams(sp);
    next.set('page', String(nextPage));
    next.set('perPage', String(perPage));
    return `${location.pathname}?${next.toString()}`;
  };

  const getPerPageLink = (nextPerPage: number): string | null => {
    if (!PER_PAGE_OPTIONS.includes(nextPerPage)) return null;

    const next = new URLSearchParams(sp);
    next.set('page', '1');
    next.set('perPage', String(nextPerPage));
    return `${location.pathname}?${next.toString()}`;
  };

  return {
    items,
    totalCount,
    currentCount,
    loading,
    page,
    perPage,
    perPageOptions: PER_PAGE_OPTIONS,
    getLink,
    getPerPageLink,
    createItemLink: '/myapp/items/new',
    refetch,
  };
};
