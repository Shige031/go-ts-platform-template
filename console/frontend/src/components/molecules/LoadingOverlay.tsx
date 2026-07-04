import { Center } from '@/components/ui/Center';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';
import { type FC } from 'react';

export const LoadingOverlay: FC<{ className?: string }> = ({ className }) => {
  return (
    <Center
      className={cn(
        'fixed left-0 top-0 z-1000 flex size-full bg-gray-30/40 text-gray-30',
        className,
      )}
    >
      <Spinner size="2xl" />
    </Center>
  );
};
