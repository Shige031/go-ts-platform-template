import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/components/ui/toast/useToast';
import { CreateItemDocument } from '@/generated/graphql';
import {
  itemFormSchema,
  createDefaultItemFormValues,
  type ItemFormValues,
} from '../../shared/components/form/item-form-schema';

export const useItemNewPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const form = useForm<ItemFormValues, unknown, ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: createDefaultItemFormValues(),
  });

  const [createMutation, { loading }] = useMutation(CreateItemDocument);

  const onSubmit = async (values: ItemFormValues) => {
    try {
      const res = await createMutation({
        variables: {
          input: {
            name: values.name,
            description: values.description || null,
          },
        },
      });

      const createdId = res.data?.createItem?.id;
      if (!createdId) {
        throw new Error('IDが返却されませんでした');
      }

      toast({ title: 'アイテムを作成しました', variant: 'success' });

      navigate(`/myapp/items/${createdId}`, { replace: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : '作成に失敗しました';
      toast({
        title: '作成に失敗しました',
        description: message,
        variant: 'error',
      });
    }
  };

  return {
    form,
    onSubmit,
    isSubmitting: loading,
  };
};
