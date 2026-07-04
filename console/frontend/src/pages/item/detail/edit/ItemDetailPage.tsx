import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { ItemForm } from '../shared/components/form/ItemForm';
import { ItemHeaderActions } from '../shared/components/header/ItemHeaderActions';
import { LoadingOverlay } from '@/components/molecules/LoadingOverlay';
import { useItemDetailPage } from './hooks/useItemDetailPage';
import { useConsoleHeader } from '@/providers/ConsoleHeaderProvider';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heading } from '@/components/molecules/Heading';

const ITEM_DETAIL_FORM_ID = 'item-detail-form';

export const ItemDetailPage = () => {
  const { item, form, onSubmit, onDelete, isSubmitting, isDeleting, loading } =
    useItemDetailPage();
  const { setHeaderActions } = useConsoleHeader();
  const itemIdForHeader = item?.id;

  useEffect(() => {
    if (loading || !itemIdForHeader) {
      setHeaderActions(null);
      return;
    }

    setHeaderActions(
      <ItemHeaderActions
        formId={ITEM_DETAIL_FORM_ID}
        isSubmitting={isSubmitting}
        showDirtyIndicator
        isDirty={form.formState.isDirty}
      />,
    );

    return () => setHeaderActions(null);
  }, [
    form.formState.isDirty,
    isSubmitting,
    loading,
    itemIdForHeader,
    setHeaderActions,
  ]);

  if (loading) return <LoadingOverlay />;
  if (!item) return <Navigate to="/myapp/404" replace />;

  return (
    <div className="space-y-4">
      {/* アイテム編集フォーム */}
      <ItemForm
        form={form}
        formId={ITEM_DETAIL_FORM_ID}
        onSubmit={onSubmit}
        showStatus
      />

      {/* 削除 */}
      <Card className="flex flex-col gap-4 bg-white p-8">
        <Heading h2>アイテムの削除</Heading>
        <p className="text-sm text-gray-50">
          削除したアイテムは元に戻せません。
        </p>
        <div>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={() => {
              if (window.confirm('このアイテムを削除しますか？')) {
                onDelete();
              }
            }}
          >
            {isDeleting ? '削除中...' : '削除する'}
          </Button>
        </div>
      </Card>
    </div>
  );
};
