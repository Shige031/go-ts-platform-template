import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { Ellipsis, EllipsisVertical } from 'lucide-react';

export type TableActionItem = {
  label: string;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
};

export function TableActionMenu({
  items,
  align = 'end',
  triggerDirection = 'horizontal',
}: {
  items: TableActionItem[];
  align?: 'start' | 'center' | 'end';
  triggerDirection?: 'horizontal' | 'vertical';
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          {triggerDirection === 'vertical' ? (
            <EllipsisVertical className="h-4 w-4" />
          ) : (
            <Ellipsis className="h-4 w-4" />
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align={align}>
        {items.map((item) => (
          <DropdownMenuItem
            key={item.label}
            disabled={item.disabled}
            onSelect={() => item.onSelect()}
            className={cn(item.destructive && 'text-red-70')}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
