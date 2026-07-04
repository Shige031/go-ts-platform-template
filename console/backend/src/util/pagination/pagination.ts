import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { ValidationException } from '../exception/validation-exception';
import { CIsPositive, CMin, CMax } from '../validation/validation';

export const DEFAULT_RECORD_PER_PAGE = 20;
export const MAX_RECORD_PER_PAGE = 100;

@ObjectType()
export class OffsetPageInfo {
  @Field(() => Int)
  offset!: number;

  @Field(() => Int)
  limit!: number;

  @Field(() => Boolean)
  hasNextPage!: boolean;

  @Field(() => Boolean)
  hasPreviousPage!: boolean;
}

export type OffsetPagination = {
  offset: number;
  limit: number;
  sortOrder: SortOrder;
};

type SortOrder = {
  field: string;
  order: 'asc' | 'desc';
};

@InputType()
export class OffsetPaginationInput {
  @Field(() => Int)
  @CMin(0, { propertyName: 'offset' })
  offset!: number;

  @CIsPositive({ propertyName: 'limit' })
  @Field(() => Int)
  @CMax(MAX_RECORD_PER_PAGE, { propertyName: 'limit' })
  @CMin(1, { propertyName: 'limit' })
  limit!: number;
}

export function normalizeOffsetPagination(p: {
  offset: number;
  limit: number;
}): { offset: number; limit: number } {
  const safeOffset = Math.max(0, p.offset);
  const safeLimit = Math.min(MAX_RECORD_PER_PAGE, Math.max(1, p.limit));
  return { offset: safeOffset, limit: safeLimit };
}

export function buildOffsetPageInfo(args: {
  offset: number;
  limit: number;
  totalCount: number;
  returnedCount: number;
}): OffsetPageInfo {
  const { offset, limit, totalCount, returnedCount } = args;
  return {
    offset,
    limit,
    hasPreviousPage: offset > 0,
    hasNextPage: offset + returnedCount < totalCount,
  };
}

@ObjectType()
export class CursorPageInfo {
  @Field(() => String, { nullable: true })
  endCursor?: string;

  @Field(() => Boolean)
  hasNextPage!: boolean;
}

export type CursorPagination = {
  first: number;
  after?: { id: string; createdAt: Date };
};

type Cursor = { id: string; createdAt: string };

export function encodeCursor(cur: Cursor): string {
  return Buffer.from(JSON.stringify(cur), 'utf-8').toString('base64');
}

export function decodeCursor(after: string): Cursor {
  try {
    const raw = Buffer.from(after, 'base64').toString('utf-8');
    const parsed = JSON.parse(raw) as Partial<Cursor>;
    if (!parsed?.id || !parsed?.createdAt) throw new Error();
    return { id: parsed.id, createdAt: parsed.createdAt };
  } catch {
    throw new ValidationException('Validation failed', [
      { key: 'after', messages: ['cursorが不正です'] },
    ]);
  }
}
