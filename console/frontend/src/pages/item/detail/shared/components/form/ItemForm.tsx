import { Card } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { UseFormReturn } from 'react-hook-form';
import type { ItemFormValues } from './item-form-schema';
import { RequiredLabel } from '@/components/molecules/RequiredLabel';
import { Heading } from '@/components/molecules/Heading';
import { ITEM_STATUSES, getItemStatusLabel } from '@/domain/item/itemStatus';

type Props = {
  form: UseFormReturn<ItemFormValues>;
  formId: string;
  onSubmit: (values: ItemFormValues) => void;
  /** ステータス選択を表示するか (編集時のみ表示する想定) */
  showStatus?: boolean;
};

export const ItemForm = ({
  form,
  formId,
  onSubmit,
  showStatus = false,
}: Props) => {
  return (
    <Form {...form}>
      <form
        id={formId}
        className="flex flex-col gap-6"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <Card className="flex flex-col gap-6 bg-white p-8">
          <Heading h2>基本設定</Heading>

          <FormField
            name="name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  名前
                  <RequiredLabel className="ml-2" />
                </FormLabel>
                <FormControl>
                  <Input placeholder="名前を入力してください" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="description"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>説明</FormLabel>
                <FormControl>
                  <Textarea placeholder="説明を入力してください" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {showStatus && (
            <FormField
              name="status"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    ステータス
                    <RequiredLabel className="ml-2" />
                  </FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="ステータスを選択してください" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ITEM_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {getItemStatusLabel(status)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </Card>
      </form>
    </Form>
  );
};
