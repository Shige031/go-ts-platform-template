import { Badge } from '@/components/ui/badge';
import type { ItemStatus } from '@/generated/graphql';
import { getItemStatusLabel } from '@/domain/item/itemStatus';
import { cn } from '@/lib/utils';

export const ItemStatusBadge = ({
  status,
  className,
}: {
  status: ItemStatus;
  className?: string;
}) => {
  const label = getItemStatusLabel(status);

  switch (status) {
    case 'DRAFT':
      return (
        <Badge
          className={cn('border-green-40 bg-green-5 text-green-40', className)}
        >
          {label}
        </Badge>
      );
    case 'PUBLISHED':
      return (
        <Badge className={cn('bg-green-60 text-white', className)}>
          {label}
        </Badge>
      );
    case 'ARCHIVED':
      return (
        <Badge className={cn('bg-gray-50 text-white', className)}>
          {label}
        </Badge>
      );
  }
};
