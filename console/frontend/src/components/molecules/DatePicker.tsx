import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function DatePicker({
  name,
  defaultValue,
  className,
}: {
  name: string;
  defaultValue?: string; // YYYY-MM-DD
  className?: string;
}) {
  return (
    <Input
      name={name}
      type="date"
      defaultValue={defaultValue}
      className={cn('w-full', className)}
    />
  );
}
