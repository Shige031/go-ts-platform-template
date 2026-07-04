import { z } from 'zod';
import { ITEM_STATUSES } from '@/domain/item/itemStatus';

export const itemFormSchema = z.object({
  name: z.string().min(1, '名前は必須です'),
  description: z.string(),
  status: z.enum(ITEM_STATUSES),
});

export type ItemFormValues = z.infer<typeof itemFormSchema>;

export const createDefaultItemFormValues = (): ItemFormValues => ({
  name: '',
  description: '',
  status: 'DRAFT',
});
