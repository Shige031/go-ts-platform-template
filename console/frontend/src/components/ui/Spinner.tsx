import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircleIcon } from 'lucide-react';

const spinnerVariants = cva('animate-spin', {
  variants: {
    size: {
      default: 'size-4',
      sm: 'size-3',
      lg: 'size-5',
      xl: 'size-10',
      '2xl': 'size-14',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

export const Spinner = ({
  className,
  size,
}: { className?: string } & VariantProps<typeof spinnerVariants>) => {
  return (
    <LoaderCircleIcon className={cn(spinnerVariants({ size, className }))} />
  );
};
