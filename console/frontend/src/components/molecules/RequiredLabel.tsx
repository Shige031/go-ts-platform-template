import { cn } from '@/lib/utils';
import type { ReactElement } from 'react';

export const RequiredLabel = ({
  className,
}: {
  className?: string;
}): ReactElement => {
  return (
    <span className={cn('text-sm font-medium text-pink-70', className)}>
      必須
    </span>
  );
};
