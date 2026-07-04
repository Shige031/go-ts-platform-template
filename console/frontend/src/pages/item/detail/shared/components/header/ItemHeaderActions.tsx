import { Button } from '@/components/ui/button';

type Props = {
  formId: string;
  isSubmitting: boolean;
  showDirtyIndicator?: boolean;
  isDirty?: boolean;
};

export const ItemHeaderActions = ({
  formId,
  isSubmitting,
  showDirtyIndicator = false,
  isDirty = false,
}: Props) => {
  const dirtySuffix = showDirtyIndicator && isDirty ? '*' : '';

  return (
    <div className="flex items-center gap-3">
      <Button
        type="submit"
        form={formId}
        className="bg-gradient-light-blue text-white hover:opacity-90"
        disabled={isSubmitting}
      >
        {isSubmitting ? '保存中...' : `保存${dirtySuffix}`}
      </Button>
    </div>
  );
};
