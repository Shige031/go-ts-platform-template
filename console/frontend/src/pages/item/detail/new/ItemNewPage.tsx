import { useEffect } from 'react';
import { ItemHeaderActions } from '../shared/components/header/ItemHeaderActions';
import { ItemForm } from '../shared/components/form/ItemForm';
import { useConsoleHeader } from '@/providers/ConsoleHeaderProvider';
import { useItemNewPage } from './hooks/useItemNewPage';

const ITEM_NEW_FORM_ID = 'item-new-form';

export const ItemNewPage = () => {
  const { form, onSubmit, isSubmitting } = useItemNewPage();
  const { setHeaderActions } = useConsoleHeader();

  useEffect(() => {
    setHeaderActions(
      <ItemHeaderActions
        formId={ITEM_NEW_FORM_ID}
        isSubmitting={isSubmitting}
      />,
    );

    return () => setHeaderActions(null);
  }, [isSubmitting, setHeaderActions]);

  return (
    <div className="flex flex-col gap-6">
      <ItemForm form={form} formId={ITEM_NEW_FORM_ID} onSubmit={onSubmit} />
    </div>
  );
};
