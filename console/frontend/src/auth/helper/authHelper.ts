import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';

export function isUnauthenticated(err: unknown): boolean {
  if (CombinedGraphQLErrors.is(err)) {
    return err.errors.some(
      (e: { extensions?: { code?: string } }) =>
        e.extensions?.code === 'UNAUTHENTICATED',
    );
  }
  if (ServerError.is(err)) return err.statusCode === 401;

  const anyErr = err as { statusCode?: number; status?: number } | null;
  return anyErr?.statusCode === 401 || anyErr?.status === 401;
}
