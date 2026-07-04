import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/molecules/DatePicker';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

export type SearchFormValues = {
  q: string;
  status: 'all' | 'active' | 'paused';
  from: string;
  to: string;
};

export function SearchForm({
  defaultValues,
  onSubmit,
  onClear,
}: {
  defaultValues: SearchFormValues;
  onSubmit: (values: SearchFormValues) => void;
  onClear: () => void;
}) {
  const form = useForm<SearchFormValues>({ defaultValues });

  // URL戻る/進む等で defaultValues が変わったら追従
  useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid gap-3 rounded-md border bg-gray-pale p-4"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <FormField
            control={form.control}
            name="q"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="検索（ID/会社名など）" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="ステータス" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全て</SelectItem>
                      <SelectItem value="active">有効</SelectItem>
                      <SelectItem value="paused">停止</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="from"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <DatePicker {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="to"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <DatePicker {...field} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" className="bg-gradient-light-blue text-white">
            検索
          </Button>
          <Button type="button" variant="outline" onClick={onClear}>
            クリア
          </Button>
        </div>
      </form>
    </Form>
  );
}
