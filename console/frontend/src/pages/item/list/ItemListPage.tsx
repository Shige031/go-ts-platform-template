import { Card } from '@/components/ui/card';
import { useItemListPage } from './hooks/useItemListPage';
import { Heading } from '@/components/molecules/Heading';
import { Button } from '@/components/ui/button';
import { ItemListTable } from './components/ItemListTable';
import { Paginator } from '@/components/molecules/pagination/Paginator';
import { Link } from 'react-router-dom';

export const ItemListPage = () => {
  const {
    items,
    totalCount,
    currentCount,
    loading,
    page,
    perPage,
    perPageOptions,
    getLink,
    getPerPageLink,
    createItemLink,
  } = useItemListPage();

  return (
    <div className="flex flex-col gap-6">
      <Card className="bg-white">
        <div className="flex flex-col gap-8 px-10 py-8">
          <div className="flex flex-row justify-between">
            <Heading h2>アイテム</Heading>
            <Button
              asChild
              className="bg-gradient-light-blue text-white hover:opacity-90"
            >
              <Link to={createItemLink}>アイテムを新規作成</Link>
            </Button>
          </div>
          <ItemListTable items={items} isLoading={loading} />
          {totalCount > 0 && (
            <Paginator
              page={page}
              perPage={perPage}
              perPageOptions={perPageOptions}
              currentCount={currentCount}
              totalCount={totalCount}
              getLink={getLink}
              getPerPageLink={getPerPageLink}
            />
          )}
        </div>
      </Card>
    </div>
  );
};
