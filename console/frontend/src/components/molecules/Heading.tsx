import { cn } from '@/lib/utils';
import type { FC, ReactNode } from 'react';

export const Heading: FC<
  {
    children: ReactNode;
    className?: string;
  } & ({ h1: true } | { h2: true } | { h3: true })
> = ({ children, className, ...props }) => {
  if ('h1' in props) {
    return <h1 className={cn('text-lg', className)}>{children}</h1>;
  } else if ('h2' in props) {
    return (
      <h2 className={cn('text-[20px] font-semibold leading-7', className)}>
        {children}
      </h2>
    );
  } else if ('h3' in props) {
    return (
      <h3 className={cn('text-[16px] font-semibold leading-6', className)}>
        {children}
      </h3>
    );
  }
};
