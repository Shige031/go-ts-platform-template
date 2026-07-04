import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/components/ui/toast/useToast';
import { useConsoleHeader } from '@/providers/ConsoleHeaderProvider';
import {
  ItemDocument,
  UpdateItemDocument,
  DeleteItemDocument,
} from '@/generated/graphql';
import {
  itemFormSchema,
  createDefaultItemFormValues,
  type ItemFormValues,
} from '../../shared/components/form/item-form-schema';

export const useItemDetailPage = () => {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setBreadcrumbOverrideLabel } = useConsoleHeader();

  const { data, loading, error, refetch } = useQuery(ItemDocument, {
    variables: { id: itemId! },
    skip: !itemId,
    fetchPolicy: 'network-only',
  });

  const form = useForm<ItemFormValues, unknown, ItemFormValues>({
    mode: 'all',
    resolver: zodResolver(itemFormSchema),
    defaultValues: createDefaultItemFormValues(),
  });

  const [updateMutation, { loading: updateLoading }] =
    useMutation(UpdateItemDocument);
  const [deleteMutation, { loading: deleteLoading }] =
    useMutation(DeleteItemDocument);

  useEffect(() => {
    if (error) {
      toast({ title: '取得に失敗しました', variant: 'error' });
    }
  }, [error, toast]);

  useEffect(() => {
    const item = data?.item;
    if (item) {
      form.reset({
        name: item.name,
        description: item.description ?? '',
        status: item.status,
      });
    }
  }, [data?.item, form]);

  useEffect(() => {
    const name = data?.item?.name;
    if (typeof name === 'string' && name.length > 0) {
      setBreadcrumbOverrideLabel(name);
    } else {
      setBreadcrumbOverrideLabel(null);
    }
    return () => setBreadcrumbOverrideLabel(null);
  }, [data?.item?.name, setBreadcrumbOverrideLabel]);

  const onSubmit = async (values: ItemFormValues) => {
    if (!itemId) return;
    try {
      await updateMutation({
        variables: {
          input: {
            id: itemId,
            name: values.name,
            description: values.description || null,
            status: values.status,
          },
        },
      });
      await refetch();
      toast({ title: '更新しました', variant: 'success' });
    } catch (e) {
      const message = e instanceof Error ? e.message : '更新に失敗しました';
      toast({
        title: '更新に失敗しました',
        description: message,
        variant: 'error',
      });
    }
  };

  const onDelete = async () => {
    if (!itemId) return;
    try {
      await deleteMutation({ variables: { id: itemId } });
      toast({ title: '削除しました', variant: 'success' });
      navigate('/myapp/items', { replace: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : '削除に失敗しました';
      toast({
        title: '削除に失敗しました',
        description: message,
        variant: 'error',
      });
    }
  };

  return {
    item: data?.item,
    form,
    onSubmit,
    onDelete,
    isSubmitting: updateLoading,
    isDeleting: deleteLoading,
    loading,
    error,
  };
};
