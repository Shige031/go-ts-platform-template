import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AppError } from 'src/util/exception/exception';
import { InvalidInputError } from './error';

function hasBody(input: unknown): input is { body?: unknown } {
  return typeof input === 'object' && input !== null && 'body' in input;
}

function hasRequestId(input: unknown): input is { requestId?: unknown } {
  return typeof input === 'object' && input !== null && 'requestId' in input;
}

function extractRequestId(req: Request): string | undefined {
  const rawReq: unknown = req;
  if (!hasBody(rawReq)) return undefined;
  const body = rawReq.body;
  if (!hasRequestId(body)) return undefined;
  return typeof body.requestId === 'string' ? body.requestId : undefined;
}

function hasMessage(input: unknown): input is { message?: unknown } {
  return typeof input === 'object' && input !== null && 'message' in input;
}

function normalizeToString(raw: unknown): string {
  if (Array.isArray(raw)) {
    return raw.map(String).join('\n');
  }
  if (typeof raw === 'string') return raw;
  if (raw == null) return 'Error';
  if (typeof raw === 'object') {
    try {
      return JSON.stringify(raw);
    } catch {
      return 'Error';
    }
  }
  if (typeof raw === 'number') return `${raw}`;
  if (typeof raw === 'boolean') return raw ? 'true' : 'false';
  if (typeof raw === 'bigint') return raw.toString();
  if (typeof raw === 'symbol') return raw.toString();
  if (typeof raw === 'function') return raw.name || 'Error';
  return 'Error';
}

function normalizeHttpExceptionMessage(exception: HttpException): string {
  const response: unknown = exception.getResponse();
  const raw =
    typeof response === 'string'
      ? response
      : hasMessage(response)
        ? (response.message ?? exception.message ?? 'Error')
        : (exception.message ?? 'Error');

  return normalizeToString(raw);
}

@Catch()
export class ExternalV1ExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const requestId = extractRequestId(req);

    // 入力が不正（ドメイン）
    if (exception instanceof InvalidInputError) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        error: {
          code: 'INVALID_INPUT',
          message: exception.message,
          request_id: requestId,
        },
      });
    }

    // AppError（ValidationExceptionなど）
    if (exception instanceof AppError) {
      const statusCode = exception.meta.statusCode ?? 400;
      const code =
        exception.meta.type === 'VALIDATION_ERROR' ? 'INVALID_INPUT' : 'ERROR';

      return res.status(statusCode).json({
        error: {
          code,
          message: exception.message,
          request_id: requestId,
        },
      });
    }

    // Nest標準例外（BadRequestExceptionなど）
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const code =
        statusCode === 400
          ? 'INVALID_INPUT'
          : statusCode === 401 || statusCode === 403
            ? 'UNAUTHORIZED'
            : 'ERROR';
      const message = normalizeHttpExceptionMessage(exception);

      return res.status(statusCode).json({
        error: { code, message, request_id: requestId },
      });
    }

    // その他
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
        request_id: requestId,
      },
    });
  }
}
