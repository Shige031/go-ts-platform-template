import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from './Pagination';
import { type FC } from 'react';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const Paginator: FC<{
  page: number;
  perPage: number;
  perPageOptions?: number[];
  currentCount: number;
  totalCount: number;
  /**
   * クエリ方式: 例) /items?page=2&perPage=20
   * パスは現在URLのpathnameを使う想定
   */
  getLink?: (page: number) => string | null;
  getPerPageLink?: (perPage: number) => string | null;
}> = ({
  page,
  perPage,
  perPageOptions = [10, 20, 50],
  currentCount,
  totalCount,
  getLink,
  getPerPageLink,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const buildLink = (nextPage: number): string | null => {
    if (getLink) return getLink(nextPage);
    if (nextPage < 1) return null;

    const sp = new URLSearchParams(location.search);
    sp.set('page', String(nextPage));
    sp.set('perPage', String(perPage));
    return `${location.pathname}?${sp.toString()}`;
  };

  const buildPerPageLink = (nextPerPage: number): string | null => {
    if (getPerPageLink) return getPerPageLink(nextPerPage);

    const sp = new URLSearchParams(location.search);
    sp.set('page', '1');
    sp.set('perPage', String(nextPerPage));
    return `${location.pathname}?${sp.toString()}`;
  };

  const maxPage = Math.max(1, Math.ceil(totalCount / perPage));
  const firstLink = buildLink(1);
  const prevLink = buildLink(page - 1);
  const nextLink = buildLink(page + 1);
  const lastLink = buildLink(maxPage);

  const startCursor = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
  const endCursor = totalCount === 0 ? 0 : startCursor + currentCount - 1;

  return (
    <Pagination>
      <PaginationContent className="w-full items-center justify-end gap-6 text-gray-50">
        <PaginationItem>
          <p className="m-0 text-sm">
            全{totalCount.toLocaleString()}件中 {startCursor.toLocaleString()}-
            {endCursor.toLocaleString()}件 を表示しています。
          </p>
        </PaginationItem>

        <PaginationItem className="flex items-center gap-2">
          <span className="text-sm">表示:</span>
          <Select
            value={String(perPage)}
            onValueChange={(value) => {
              const next = buildPerPageLink(Number(value));
              if (next) {
                navigate(next);
              }
            }}
          >
            <SelectTrigger
              size="sm"
              className="h-auto min-w-0 gap-1 border-0 bg-transparent px-0 py-0 text-sm shadow-none focus-visible:ring-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {perPageOptions.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </PaginationItem>

        <div className="flex items-center gap-1">
          <PaginationItem>
            <PaginationLink
              to={firstLink ?? '#'}
              disabled={!firstLink || page === 1}
              size="icon-sm"
              className="text-gray-50"
            >
              <ChevronsLeft className="size-4" />
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationPrevious
              to={prevLink ?? '#'}
              disabled={!prevLink}
              size="icon-sm"
              className="text-gray-50"
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              to={nextLink ?? '#'}
              disabled={!nextLink}
              size="icon-sm"
              className="text-gray-50"
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink
              to={lastLink ?? '#'}
              disabled={!lastLink || page === maxPage}
              size="icon-sm"
              className="text-gray-50"
            >
              <ChevronsRight className="size-4" />
            </PaginationLink>
          </PaginationItem>
        </div>
      </PaginationContent>
    </Pagination>
  );
};
