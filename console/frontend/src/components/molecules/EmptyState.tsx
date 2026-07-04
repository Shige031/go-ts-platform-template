import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-md border bg-gray-pale p-8 text-center text-navy-100',
        className,
      )}
    >
      <div className="text-lg font-semibold">{title}</div>
      {description && (
        <div className="mt-2 text-sm text-gray-50">{description}</div>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
