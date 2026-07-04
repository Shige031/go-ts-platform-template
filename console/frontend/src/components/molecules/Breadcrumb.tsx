import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export type BreadcrumbItem = {
  label: ReactNode;
  to?: string;
};

export function Breadcrumb({
  items,
  variant = 'default',
  className,
}: {
  items: BreadcrumbItem[];
  variant?: 'default' | 'consoleHeader';
  className?: string;
}) {
  if (!items.length) return null;

  const styles =
    variant === 'consoleHeader'
      ? {
          nav: 'flex flex-wrap items-center gap-2 text-sm text-gray-50',
          link: 'hover:underline',
          page: 'text-navy-100',
          separator: 'text-gray-30',
        }
      : {
          nav: 'flex flex-wrap items-center gap-2 text-xs text-gray-50',
          link: 'hover:underline',
          page: 'text-navy-100',
          separator: 'text-gray-30',
        };

  return (
    <nav aria-label="breadcrumb" className={cn(styles.nav, className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;

        const content =
          item.to && !isLast ? (
            <Link className={styles.link} to={item.to}>
              {item.label}
            </Link>
          ) : (
            <span className={cn(isLast && styles.page)}>{item.label}</span>
          );

        return (
          <span key={idx} className="flex items-center gap-2">
            {content}
            {!isLast &&
              (variant === 'consoleHeader' ? (
                <ChevronRight className={cn('size-4', styles.separator)} />
              ) : (
                <span className={styles.separator}>/</span>
              ))}
          </span>
        );
      })}
    </nav>
  );
}
