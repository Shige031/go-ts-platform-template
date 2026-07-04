import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { LoadingOverlay } from '@/components/molecules/LoadingOverlay';
import { Link } from 'react-router-dom';
import type { ItemListRow } from '../hooks/useItemListPage';
import { ItemStatusBadge } from './ItemStatusBadge';

type Props = {
  items: ItemListRow[];
  isLoading: boolean;
};

export const ItemListTable = (props: Props) => {
  const { items, isLoading } = props;
  if (isLoading) return <LoadingOverlay />;
  return (
    <Table className="mt-4">
      <TableHeader className="[&_tr]:bg-gray-5">
        <TableRow className="hover:bg-gray-5">
          <TableHead className="w-24 text-center font-bold text-gray-50">
            ステータス
          </TableHead>
          <TableHead className="w-64 font-bold text-gray-50">名前</TableHead>
          <TableHead className="font-bold text-gray-50">説明</TableHead>
          <TableHead className="w-44 font-bold text-gray-50">
            作成日時
          </TableHead>
          <TableHead className="w-44 font-bold text-gray-50">
            更新日時
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="h-32 w-full text-center">
              アイテムがありません。「アイテムを新規作成」から作成してください
            </TableCell>
          </TableRow>
        )}
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="py-4 text-center">
              <ItemStatusBadge status={item.status} />
            </TableCell>
            <TableCell className="py-4">
              <Link
                className="text-blue-70 hover:underline"
                to={item.detailLink}
              >
                {item.name}
              </Link>
            </TableCell>
            <TableCell className="py-4 text-gray-50">
              {item.description}
            </TableCell>
            <TableCell className="py-4 text-gray-50">
              {item.createdAt}
            </TableCell>
            <TableCell className="py-4 text-gray-50">
              {item.updatedAt}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
