import * as React from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';

import { buttonVariants, type ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const Pagination = ({
  className,
  ...props
}: React.ComponentProps<'nav'>) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn('mx-auto flex w-full justify-center', className)}
    {...props}
  />
);

export const PaginationContent = ({
  className,
  ref,
  ...props
}: React.ComponentProps<'ul'>) => (
  <ul
    ref={ref}
    className={cn('flex flex-row items-center gap-1', className)}
    {...props}
  />
);

export const PaginationItem = ({
  className,
  ref,
  ...props
}: React.ComponentProps<'li'>) => (
  <li ref={ref} className={cn('', className)} {...props} />
);

type PaginationLinkProps = {
  isActive?: boolean;
  disabled?: boolean;
} & Pick<ButtonProps, 'size'> &
  Omit<LinkProps, 'className'> & { className?: string };

export const PaginationLink = ({
  className,
  isActive,
  size = 'icon',
  disabled,
  to,
  onClick,
  ...props
}: PaginationLinkProps) => (
  <Link
    aria-current={isActive ? 'page' : undefined}
    aria-disabled={disabled || undefined}
    to={disabled ? '#' : to}
    onClick={(e) => {
      if (disabled) e.preventDefault();
      onClick?.(e);
    }}
    className={cn(
      buttonVariants({
        variant: isActive ? 'outline' : 'ghost',
        size,
      }),
      'aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
      className,
    )}
    {...props}
  />
);

export const PaginationPrevious = (
  props: React.ComponentProps<typeof PaginationLink>,
) => (
  <PaginationLink aria-label="Go to previous page" {...props}>
    <ChevronLeft className="size-4" />
  </PaginationLink>
);

export const PaginationNext = (
  props: React.ComponentProps<typeof PaginationLink>,
) => (
  <PaginationLink aria-label="Go to next page" {...props}>
    <ChevronRight className="size-4" />
  </PaginationLink>
);

export const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<'span'>) => (
  <span
    aria-hidden
    className={cn('flex h-9 w-9 items-center justify-center', className)}
    {...props}
  >
    <MoreHorizontal className="size-4" />
    <span className="sr-only">More pages</span>
  </span>
);
