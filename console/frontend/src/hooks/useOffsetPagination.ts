import { useSearchParams } from 'react-router-dom';

const toPositiveInt = (value: string | null, fallback: number): number => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
};

export const useOffsetPagination = ({
  defaultPage = 1,
  defaultPerPage = 20,
  allowedPerPages,
}: {
  defaultPage?: number;
  defaultPerPage?: number;
  allowedPerPages?: number[];
}) => {
  const [sp] = useSearchParams();
  const page = toPositiveInt(sp.get('page'), defaultPage);
  const requestedPerPage = toPositiveInt(sp.get('perPage'), defaultPerPage);
  const perPage =
    allowedPerPages && !allowedPerPages.includes(requestedPerPage)
      ? defaultPerPage
      : requestedPerPage;
  const offset = Math.max(0, (page - 1) * perPage);

  return { page, perPage, offset, sp };
};
