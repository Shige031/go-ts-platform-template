import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  UnauthorizedException,
} from '@nestjs/common';
import { GraphQLError } from 'graphql';
import { AppError, AppErrorMeta } from './exception';

export type ErrorType = AppErrorMeta['type'];

export type ErrorPayload = {
  type: ErrorType;
  statusCode: number;
  code?: string;
  message: string;
  description?: unknown;
  shouldReport: boolean;
};

function toStringArrayMessage(input: unknown): string[] | undefined {
  if (Array.isArray(input) && input.every((x) => typeof x === 'string')) {
    return input;
  }
  if (typeof input === 'string') return [input];
  return undefined;
}

export function mapExceptionToErrorPayload(exception: unknown): ErrorPayload {
  // AppError（アプリ層の例外） → payload
  if (exception instanceof AppError) {
    const { type, statusCode, description, shouldReport } = exception.meta;
    const code =
      type === 'UNAUTHENTICATED'
        ? 'UNAUTHENTICATED'
        : type === 'FORBIDDEN'
          ? 'FORBIDDEN'
          : undefined;
    return {
      type,
      statusCode,
      code,
      message: exception.message,
      description,
      shouldReport: shouldReport ?? true,
    };
  }

  // 既にGraphQLErrorとして上がってきた場合は、messageだけは拾ってINTERNAL_ERRORに寄せる
  // （GraphQL層では基本そのまま返すので、REST側の保険用途）
  if (exception instanceof GraphQLError) {
    return {
      type: 'INTERNAL_ERROR',
      statusCode: 500,
      message: exception.message || 'Internal server error',
      shouldReport: true,
    };
  }

  // NestのHttpException → payload
  if (exception instanceof HttpException) {
    const statusCode = exception.getStatus();
    const response = exception.getResponse();
    const rawMessage =
      typeof response === 'string'
        ? response
        : (response as { message?: unknown })?.message;
    const messages = toStringArrayMessage(rawMessage);
    const message = messages?.join('\n') ?? exception.message ?? 'Error';

    if (exception instanceof UnauthorizedException && statusCode === 401) {
      return {
        type: 'UNAUTHENTICATED',
        code: 'UNAUTHENTICATED',
        statusCode: 401,
        message,
        shouldReport: false,
      };
    }
    if (exception instanceof ForbiddenException && statusCode === 403) {
      return {
        type: 'FORBIDDEN',
        code: 'FORBIDDEN',
        statusCode: 403,
        message,
        shouldReport: false,
      };
    }
    if (exception instanceof BadRequestException && statusCode === 400) {
      return {
        type: 'VALIDATION_ERROR',
        statusCode: 400,
        message,
        description: undefined,
        shouldReport: false,
      };
    }
    if (statusCode === 404) {
      return {
        type: 'NOT_FOUND',
        statusCode: 404,
        message,
        shouldReport: false,
      };
    }

    return {
      type: statusCode >= 500 ? 'INTERNAL_ERROR' : 'BUSINESS_ERROR',
      statusCode,
      message,
      shouldReport: statusCode >= 500,
    };
  }

  // 予期せぬ例外
  return {
    type: 'INTERNAL_ERROR',
    statusCode: 500,
    message: 'Internal server error',
    shouldReport: true,
  };
}
