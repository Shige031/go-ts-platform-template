import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { CopyToClipboardButton } from './Clipboard/CopyToClipboardButton';

export function DataField({
  label,
  value,
  copyValue,
  className,
}: {
  label: ReactNode;
  value: string;
  copyValue?: string;
  className?: string;
}) {
  return (
    <div className={cn('grid gap-2', className)}>
      <div className="text-sm font-bold text-gray-90">{label}</div>
      <div className="flex overflow-hidden rounded-md border border-gray-20 bg-gray-5">
        <div className="min-w-0 flex-1 px-4 py-3 text-sm text-gray-90">
          {value}
        </div>
        {copyValue && (
          <CopyToClipboardButton
            value={copyValue}
            className="h-auto w-11 rounded-none border-l border-gray-20 bg-white hover:bg-gray-5"
          />
        )}
      </div>
    </div>
  );
}
