import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/toast/useToast';
import { useClipboard } from './useClipboard';
import { CheckIcon, ClipboardCopyIcon } from 'lucide-react';
import { useState } from 'react';

export function CopyToClipboardButton({
  value,
  className,
  label = 'コピー',
}: {
  value: string;
  className?: string;
  label?: string;
}) {
  const { copy } = useClipboard();
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn('h-8 w-8', className)}
      onClick={async () => {
        await copy(value);
        setCopied(true);
        toast({ variant: 'success', title: 'コピーしました' });
        window.setTimeout(() => setCopied(false), 1200);
      }}
      aria-label={label}
    >
      {copied ? (
        <CheckIcon className="h-4 w-4" />
      ) : (
        <ClipboardCopyIcon className="h-4 w-4" />
      )}
    </Button>
  );
}
