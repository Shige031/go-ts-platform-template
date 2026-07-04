// AppErrorはGraphQLもNestもimportしない
export type AppErrorMeta = {
  type:
    | 'VALIDATION_ERROR'
    | 'BUSINESS_ERROR'
    | 'NOT_FOUND'
    | 'UNAUTHENTICATED'
    | 'FORBIDDEN'
    | 'INTERNAL_ERROR';
  statusCode: number;
  description?: unknown;
  shouldReport?: boolean;
};

export class AppError extends Error {
  constructor(
    message: string,
    public meta: AppErrorMeta,
  ) {
    super(message);
  }
}
