import type { ItemStatus } from '@/generated/graphql';

export const ITEM_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
} as const;

export const ITEM_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;

export const getItemStatusLabel = (status: ItemStatus): string => {
  switch (status) {
    case 'DRAFT':
      return '下書き';
    case 'PUBLISHED':
      return '公開中';
    case 'ARCHIVED':
      return 'アーカイブ';
  }
};
