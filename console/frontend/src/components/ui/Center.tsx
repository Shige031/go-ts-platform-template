import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export const Center = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      {children}
    </div>
  );
};

export const AbsoluteCenter = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return <Center className={cn('absolute', className)}>{children}</Center>;
};
